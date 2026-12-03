use std::thread;
use std::time::Duration;

use neurobuild_activitywatch::{AfkStatus, AwClient};

/// Canned loopback ActivityWatch server for real HTTP GET tests.
fn fixture(
    expected_requests: usize,
    handler: impl Fn(&str) -> (u16, String) + Send + 'static,
) -> (u16, thread::JoinHandle<()>) {
    let server = tiny_http::Server::http("127.0.0.1:0").expect("bind fixture");
    let port = server.server_addr().to_ip().expect("ip addr").port();
    let handle = thread::spawn(move || {
        for _ in 0..expected_requests {
            let request = match server.recv_timeout(Duration::from_secs(2)) {
                Ok(Some(request)) => request,
                _ => break,
            };
            assert_eq!(request.method(), &tiny_http::Method::Get);
            let (code, body) = handler(request.url());
            let header =
                tiny_http::Header::from_bytes(&b"Content-Type"[..], &b"application/json"[..])
                    .unwrap();
            let response = tiny_http::Response::from_string(body)
                .with_status_code(code)
                .with_header(header);
            let _ = request.respond(response);
        }
    });
    (port, handle)
}

fn buckets() -> (u16, String) {
    (
        200,
        r#"{"aw-watcher-window_test":{"type":"currentwindow"},
            "aw-watcher-afk_test":{"type":"afkstatus"}}"#
            .to_string(),
    )
}

fn window_events(app: &str) -> (u16, String) {
    (
        200,
        format!(
            r#"[{{"timestamp":"2026-12-02T22:00:00Z","duration":3.5,
                 "data":{{"app":"{app}","title":"private title"}}}}]"#
        ),
    )
}

fn afk_events(status: &str) -> (u16, String) {
    (
        200,
        format!(
            r#"[{{"timestamp":"2026-12-02T22:00:00Z","duration":3.5,
                 "data":{{"status":"{status}"}}}}]"#
        ),
    )
}

fn happy_handler(url: &str) -> (u16, String) {
    if url.contains("/events") {
        if url.contains("aw-watcher-window_") {
            window_events("discord")
        } else if url.contains("aw-watcher-afk_") {
            afk_events("not-afk")
        } else {
            (404, "{}".to_string())
        }
    } else {
        buckets()
    }
}

#[test]
fn reads_latest_window_app_and_afk_over_loopback_http() {
    let (base, handle) = fixture(3, happy_handler);
    let current = AwClient::with_loopback_port(base)
        .fetch_current()
        .expect("fetch");
    handle.join().unwrap();

    assert_eq!(current.app, "discord");
    assert_eq!(current.afk, AfkStatus::Active);
    assert_eq!(current.timestamp, "2026-12-02T22:00:00Z");
    assert_eq!(current.duration, 3.5);
}

#[test]
fn reports_away_status_from_latest_afk_event() {
    let (base, handle) = fixture(3, |url| {
        if url.contains("/events") && url.contains("aw-watcher-afk_") {
            afk_events("afk")
        } else {
            happy_handler(url)
        }
    });
    let current = AwClient::with_loopback_port(base)
        .fetch_current()
        .expect("fetch");
    handle.join().unwrap();

    assert_eq!(current.afk, AfkStatus::Away);
}

#[test]
fn http_errors_are_reported_not_hidden() {
    let (base, handle) = fixture(1, |_| (500, "boom".to_string()));
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("500"), "{error}");
}

#[test]
fn non_json_responses_are_reported_not_hidden() {
    let (base, handle) = fixture(1, |_| (200, "not json".to_string()));
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("json"), "{error}");
}

#[test]
fn missing_afk_bucket_is_an_error_not_active() {
    let (base, handle) = fixture(1, |_| (200, r#"{"aw-watcher-window_test":{}}"#.to_string()));
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("aw-watcher-afk"), "{error}");
}

#[test]
fn unknown_afk_status_is_an_error_not_active() {
    let (base, handle) = fixture(3, |url| {
        if url.contains("/events") && url.contains("aw-watcher-afk_") {
            afk_events("meeting")
        } else {
            happy_handler(url)
        }
    });
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("unknown AFK status"), "{error}");
}

#[test]
fn empty_afk_events_are_an_error_not_active() {
    let (base, handle) = fixture(3, |url| {
        if url.contains("/events") && url.contains("aw-watcher-afk_") {
            (200, "[]".to_string())
        } else {
            happy_handler(url)
        }
    });
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("no events"), "{error}");
}

#[test]
fn redirects_are_not_followed() {
    let (base, handle) = fixture(1, |_| (302, "{}".to_string()));
    let error = AwClient::with_loopback_port(base)
        .fetch_current()
        .unwrap_err();
    handle.join().unwrap();

    assert!(error.to_string().contains("302"), "{error}");
}
