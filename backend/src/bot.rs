use std::env;
use std::sync::OnceLock;
use twilight_gateway::{Intents, Shard, ShardId};
use twilight_model::gateway::payload::incoming::MessageCreate;
use twilight_model::gateway::event::Event;
use tracing::{info, warn};
use regex::Regex;

// Lazy initialization of the Regex engine to ensure zero-latency during runtime.
static THREAT_SIGNATURES: OnceLock<Regex> = OnceLock::new();

/// returns a reference to the compiled regex for threat detection.
fn get_threat_parser() -> &'static Regex {
    THREAT_SIGNATURES.get_or_init(|| {
        // Regex to detect common discord scams, ip loggers, and phishing patterns.
        Regex::new(r"(?i)(discord\.gg/|free nitro|steamcommunity.*trade|grabify|ip-logger)").unwrap()
    })
}

/// Entry point for the Discord Gateway Shard.
pub async fn start_bot() -> anyhow::Result<()> {
    let token = env::var("DISCORD_TOKEN").expect("DISCORD_TOKEN environment variable required");
    
    // Request only necessary intents to minimize bandwidth and processing.
    let intents = Intents::GUILD_MESSAGES | Intents::MESSAGE_CONTENT | Intents::GUILDS;

    let mut shard = Shard::new(ShardId::ONE, token, intents);
    info!("Gateway Shard initialized. Connecting to Discord...");

    loop {
        let event = match shard.next_event().await {
            Ok(event) => event,
            Err(source) => {
                warn!("Gateway Connection Error: {:?}", source);
                if source.is_fatal() {
                    break;
                }
                continue;
            }
        };

        match event {
            Event::Ready(_) => info!("CyberSentinel Bot is ONLINE and auditing events."),
            Event::MessageCreate(msg) => {
                // Offload message processing to a lightweight async task
                tokio::spawn(analyze_message(*msg));
            }
            _ => {}
        }
    }

    Ok(())
}

/// Analyzes message content against known threat signatures.
async fn analyze_message(msg: MessageCreate) {
    // Ignore self and other bots to prevent feedback loops
    if msg.author.bot {
        return;
    }

    let parser = get_threat_parser();

    if parser.is_match(&msg.content) {
        warn!(
            "THREAT DETECTED | User: {} (ID: {}) | Content: {}", 
            msg.author.name, msg.author.id, msg.content
        );
    }
}