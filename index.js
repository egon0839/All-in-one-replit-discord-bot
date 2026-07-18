const { Client, Message, MessageEmbed, Collection } = require("discord.js");
const colors = require("colors");
const fs = require("fs");
const emojis = require("./config/emojis.json");
const config = require("./config/config.json");

// Client definition
// Removed duplicate `const Discord = require("discord.js")` (was unused).
// Removed deprecated discord.js v12-only options that are rejected in v13+:
//   messageCacheLifetime, fetchAllMembers, messageCacheMaxSize,
//   restTimeOffset, restWsBridgetimeout, disableEveryone.
// `allowedMentions` replaces the old `disableEveryone: true` flag.
const client = new Client({
  shards: "auto",
  allowedMentions: { parse: ["users", "roles"], repliedUser: true },
  partials: ["MESSAGE", "CHANNEL", "REACTION"],
  presence: {
    status: "dnd",
  },
});
module.exports = client;

const mongoose = require("mongoose");
mongose
  .connect(config.mongo)
  // Removed deprecated Mongoose 6 options (useNewUrlParser, useUnifiedTopology,
  // useFindAndModify, useCreateIndex) — they are no-ops / warnings in Mongoose 6+.
  // Fixed: was `.then(console.log(...))` which called console.log immediately
  // (at parse time), not inside the resolved callback.
  .then(() =>
    console.log(
      `
    .......................................................................................
    ............................. Mongo DB Connected .......................................
    .......................................................................................
    `
    )
  )
  .catch((err) => console.error("[MongoDB] Connection error:", err));

// Loading discord-buttons
const dbs = require("discord-buttons");
dbs(client);

// Global Variables
client.commands = new Collection();
client.aliases = new Collection();
client.events = new Collection();
client.cooldowns = new Collection();
client.category = fs.readdirSync("./commands/");
client.db = require("quick.db");

function requirehandlers() {
  client.basicshandlers = ["command", "events", "distube"];
  client.basicshandlers.forEach((handler) => {
    try {
      require(`./handlers/${handler}`)(client);
    } catch (e) {
      // Use console.error so failures surface as errors, not info logs
      console.error(`[Handler] Failed to load '${handler}':`, e);
    }
  });
}
requirehandlers();

client.login(config.token);

module.exports.requirehandlers = requirehandlers;
