//! Read-only, one-shot client for the local ActivityWatch REST API.
//!
//! The client deliberately talks only to the configured loopback base URL
//! (`http://127.0.0.1:5600` in production), follows no redirects, uses no
//! proxy, and caps response bodies. It reports the latest *recorded* window
//! app and AFK status; it does not prove that ActivityWatch is currently live.

use std::collections::BTreeMap;
use std::fmt;
use std::io::Read;
use std::time::Duration;

use serde_json::Value;

/// Fixed production endpoint for ActivityWatch's local server.
pub const DEFAULT_AW_BASE: &str = "http://127.0.0.1:5600";

const WINDOW_PREFIX: &str = "aw-watcher-window_";
const AFK_PREFIX: &str = "aw-watcher-afk_";
const MAX_BODY: u64 = 1024 * 1024;

/// AFK status from the latest AFK event.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AfkStatus {
    /// The user was active (`not-afk` in ActivityWatch).
    Active,
    /// The user was away (`afk` in ActivityWatch).
    Away,
}

impl AfkStatus {
    /// ActivityWatch's wire value for this status.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Active => "not-afk",
            Self::Away => "afk",
        }
    }
}

impl fmt::Display for AfkStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

/// Latest recorded window event plus the matching AFK event.
#[derive(Debug, Clone, PartialEq)]
pub struct CurrentActivity {
    pub app: String,
    pub afk: AfkStatus,
    pub timestamp: String,
    pub duration: f64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AwError(String);

impl fmt::Display for AwError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "activitywatch: {}", self.0)
    }
}

impl std::error::Error for AwError {}

/// Minimal client for the local ActivityWatch REST API.
pub struct AwClient {
    base: String,
    agent: ureq::Agent,
}

impl AwClient {
    /// Client fixed to the production loopback endpoint.
    pub fn local() -> Self {
        Self::with_loopback_port(5600)
    }

    /// Client for a loopback server on an alternate port (used by tests).
    #[doc(hidden)]
    pub fn with_loopback_port(port: u16) -> Self {
        let agent = ureq::AgentBuilder::new()
            .timeout(Duration::from_secs(3))
            .timeout_connect(Duration::from_secs(1))
            .timeout_read(Duration::from_secs(2))
            .timeout_write(Duration::from_secs(1))
            .redirects(0)
            .try_proxy_from_env(false)
            .build();
        Self {
            base: format!("http://127.0.0.1:{port}"),
            agent,
        }
    }

    /// Read the latest window and AFK events from the paired buckets.
    pub fn fetch_current(&self) -> Result<CurrentActivity, AwError> {
        let buckets = self.get_json("/api/0/buckets/")?;
        let buckets = buckets
            .as_object()
            .ok_or_else(|| AwError("bucket list is not an object".into()))?;
        let (window_id, afk_id) = select_bucket_pair(buckets, local_hostname().as_deref())?;

        let window_event = self.latest_event(&window_id)?;
        let data = window_event
            .get("data")
            .and_then(Value::as_object)
            .ok_or_else(|| AwError("window event missing data".into()))?;
        let app = data
            .get("app")
            .and_then(Value::as_str)
            .filter(|app| !app.is_empty())
            .ok_or_else(|| AwError("window event missing data.app".into()))?
            .to_owned();

        let afk_event = self.latest_event(&afk_id)?;
        let status = afk_event
            .get("data")
            .and_then(Value::as_object)
            .and_then(|data| data.get("status"))
            .and_then(Value::as_str)
            .ok_or_else(|| AwError("AFK event missing data.status".into()))?;
        let afk = match status {
            "afk" => AfkStatus::Away,
            "not-afk" => AfkStatus::Active,
            other => {
                return Err(AwError(format!(
                    "unknown AFK status {other:?} (expected \"afk\" or \"not-afk\")"
                )))
            }
        };

        Ok(CurrentActivity {
            app,
            afk,
            timestamp: window_event
                .get("timestamp")
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_owned(),
            duration: window_event
                .get("duration")
                .and_then(Value::as_f64)
                .unwrap_or(0.0),
        })
    }

    fn get_json(&self, path: &str) -> Result<Value, AwError> {
        let url = format!("{}{}", self.base, path);
        let response = match self.agent.get(&url).call() {
            Ok(response) => response,
            Err(ureq::Error::Status(code, _)) => {
                return Err(AwError(format!("GET {path}: HTTP {code}")))
            }
            Err(error) => return Err(AwError(format!("GET {path}: {error}"))),
        };

        let status = response.status();
        if !(200..300).contains(&status) {
            return Err(AwError(format!("GET {path}: HTTP {status}")));
        }

        let mut body = String::new();
        response
            .into_reader()
            .take(MAX_BODY)
            .read_to_string(&mut body)
            .map_err(|error| AwError(format!("read {path}: {error}")))?;
        serde_json::from_str(&body).map_err(|error| AwError(format!("json {path}: {error}")))
    }

    fn latest_event(&self, bucket: &str) -> Result<Value, AwError> {
        let path = format!(
            "/api/0/buckets/{}/events?limit=1",
            encode_path_segment(bucket)
        );
        let value = self.get_json(&path)?;
        let events = value
            .as_array()
            .ok_or_else(|| AwError(format!("events for {bucket} is not an array")))?;
        events
            .first()
            .cloned()
            .ok_or_else(|| AwError(format!("bucket {bucket} has no events")))
    }
}

fn select_bucket_pair(
    buckets: &serde_json::Map<String, Value>,
    local_host: Option<&str>,
) -> Result<(String, String), AwError> {
    let mut windows = BTreeMap::new();
    let mut afks = BTreeMap::new();
    for key in buckets.keys() {
        if let Some(suffix) = key.strip_prefix(WINDOW_PREFIX) {
            if !suffix.is_empty() {
                windows.insert(suffix, key.as_str());
            }
        } else if let Some(suffix) = key.strip_prefix(AFK_PREFIX) {
            if !suffix.is_empty() {
                afks.insert(suffix, key.as_str());
            }
        }
    }

    let pairs: Vec<(&str, &str, &str)> = windows
        .iter()
        .filter_map(|(suffix, window)| afks.get(suffix).map(|afk| (*suffix, *window, *afk)))
        .collect();

    match pairs.as_slice() {
        [] => Err(no_pair_error(&windows, &afks)),
        [(_, window, afk)] => Ok(((*window).to_owned(), (*afk).to_owned())),
        _ => {
            if let Some(host) = local_host {
                let matching: Vec<_> = pairs
                    .iter()
                    .filter(|(suffix, _, _)| suffix.eq_ignore_ascii_case(host))
                    .collect();
                if let [matching] = matching.as_slice() {
                    return Ok((matching.1.to_owned(), matching.2.to_owned()));
                }
            }

            let suffixes: Vec<&str> = pairs.iter().map(|(suffix, _, _)| *suffix).collect();
            Err(AwError(format!(
                "multiple complete window/AFK bucket pairs ({}); cannot identify the local host, refusing to guess",
                suffixes.join(", ")
            )))
        }
    }
}

fn no_pair_error(windows: &BTreeMap<&str, &str>, afks: &BTreeMap<&str, &str>) -> AwError {
    if windows.is_empty() && afks.is_empty() {
        return AwError("no aw-watcher-window_* or aw-watcher-afk_* buckets".into());
    }
    if afks.is_empty() {
        return AwError(format!(
            "no aw-watcher-afk_* bucket for {} window bucket(s)",
            windows.len()
        ));
    }
    if windows.is_empty() {
        return AwError(format!(
            "no aw-watcher-window_* bucket for {} AFK bucket(s)",
            afks.len()
        ));
    }

    let suffixes: Vec<&str> = windows.keys().copied().collect();
    AwError(format!(
        "no matching window/AFK bucket suffix (window suffixes: {})",
        suffixes.join(", ")
    ))
}

fn local_hostname() -> Option<String> {
    ["COMPUTERNAME", "HOSTNAME"]
        .iter()
        .filter_map(|key| std::env::var(key).ok())
        .map(|value| value.trim().to_owned())
        .find(|value| !value.is_empty())
}

fn encode_path_segment(value: &str) -> String {
    let mut encoded = String::with_capacity(value.len());
    for byte in value.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'.' | b'_' | b'~' => {
                encoded.push(byte as char)
            }
            _ => encoded.push_str(&format!("%{byte:02X}")),
        }
    }
    encoded
}

#[cfg(test)]
mod tests {
    use super::*;

    fn bucket_map(value: Value) -> serde_json::Map<String, Value> {
        value.as_object().expect("object").clone()
    }

    #[test]
    fn pairs_window_and_afk_buckets_by_suffix() {
        let buckets = bucket_map(serde_json::json!({
            "aw-watcher-window_pc": {"type": "currentwindow"},
            "aw-watcher-afk_pc": {"type": "afkstatus"},
            "aw-watcher-window_unmatched": {"type": "currentwindow"}
        }));

        let (window, afk) = select_bucket_pair(&buckets, None).expect("one pair");
        assert_eq!(window, "aw-watcher-window_pc");
        assert_eq!(afk, "aw-watcher-afk_pc");
    }

    #[test]
    fn multiple_pairs_require_an_unambiguous_local_host() {
        let buckets = bucket_map(serde_json::json!({
            "aw-watcher-window_pc": {},
            "aw-watcher-afk_pc": {},
            "aw-watcher-window_laptop": {},
            "aw-watcher-afk_laptop": {}
        }));

        let (window, afk) = select_bucket_pair(&buckets, Some("LAPTOP")).expect("local host match");
        assert_eq!(window, "aw-watcher-window_laptop");
        assert_eq!(afk, "aw-watcher-afk_laptop");

        let error = select_bucket_pair(&buckets, Some("desktop")).expect_err("ambiguous");
        assert!(error.to_string().contains("multiple complete"), "{error}");
    }
}
