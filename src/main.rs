use std::process::ExitCode;

use neurobuild_activitywatch::AwClient;

fn main() -> ExitCode {
    match AwClient::local().fetch_current() {
        Ok(current) => {
            println!("latest recorded app: {}", current.app);
            println!("latest recorded afk: {}", current.afk);
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("error: {error}");
            eprintln!("is ActivityWatch running at http://127.0.0.1:5600?");
            ExitCode::FAILURE
        }
    }
}
