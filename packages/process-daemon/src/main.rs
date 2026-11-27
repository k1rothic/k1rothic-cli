fn main() {
    if let Err(error) = k1rothic_pty::client::run_cli() {
        eprintln!("error: {error:#}");
        std::process::exit(1);
    }
}
