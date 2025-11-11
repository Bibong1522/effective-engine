const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events,
  REST,
  Routes,
  SlashCommandBuilder
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// ✅ Register slash commands
client.on(Events.ClientReady, async () => {
  const commands = [
    new SlashCommandBuilder()
      .setName('verify')
      .setDescription('Send the verification message in this channel (server only)'),
    new SlashCommandBuilder()
      .setName('sendverify')
      .setDescription('Send the verification message to your DMs as a reminder')
  ].map(cmd => cmd.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log('✅ Slash commands registered globally.');
  } catch (error) {
    console.error('❌ Failed to register commands:', error);
  }
});

// ✅ Handle commands and button interactions
client.on(Events.InteractionCreate, async (interaction) => {
  // 🔹 /verify → sends verification embed in the server
  if (interaction.isChatInputCommand() && interaction.commandName === 'verify') {
    const embed = new EmbedBuilder()
      .setTitle('Welcome to Steal A Brainrot Rewards | ✨EVENT✨')
      .setDescription(
        'Click the button below to **Verify with RoVer** and gain access to the rest of the server.'
      )
      .setColor(0x00FF00)
      .setTimestamp();

    const verifyButton = new ButtonBuilder()
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success)
      .setCustomId('server_verify_button');

    const helpButton = new ButtonBuilder()
      .setLabel('Need Help?')
      .setStyle(ButtonStyle.Link)
      .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await interaction.reply({ embeds: [embed], components: [row] });
  }

  // 🔹 /sendverify → sends DM verification reminder
  if (interaction.isChatInputCommand() && interaction.commandName === 'sendverify') {
    try {
      const dmEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('Hello!')
        .setDescription(
          'You must have the **@Verified role** (green color) to join this community.\n\nClick on the green button below to verify yourself and get access.'
        );

      const verifyButton = new ButtonBuilder()
        .setLabel('Verify with RoVer')
        .setStyle(ButtonStyle.Success)
        .setCustomId('dm_verify_button');

      const helpButton = new ButtonBuilder()
        .setLabel('Need Help?')
        .setStyle(ButtonStyle.Link)
        .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

      const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

      await interaction.user.send({ embeds: [dmEmbed], components: [row] });
      await interaction.reply({ content: '📩 Check your DMs — I just sent you the verification message!', ephemeral: true });
    } catch (error) {
      await interaction.reply({
        content: '❗ I could not DM you! Please make sure your DMs are open.',
        ephemeral: true
      });
    }
  }

  // 🔹 Handle button clicks (server + DM)
  if (interaction.isButton()) {
    if (
      interaction.customId === 'server_verify_button' ||
      interaction.customId === 'dm_verify_button'
    ) {
      const replyEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setDescription(
          'You are not verified with **RoVer!**\n\nYou can verify by going to **https://ro-verify-sabtraders.netlify.app/**'
        );

      await interaction.reply({ embeds: [replyEmbed], ephemeral: true });
    }
  }
});

// ✅ Automatically DM new members on join
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const dmEmbed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle('Hello!')
      .setDescription(
        'You must have the **@Verified role** (green color) to join this community.\n\nClick on the green button below to verify yourself and get access.'
      );

    const verifyButton = new ButtonBuilder()
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success)
      .setCustomId('dm_verify_button');

    const helpButton = new ButtonBuilder()
      .setLabel('Need Help?')
      .setStyle(ButtonStyle.Link)
      .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
    console.log(`📨 Sent DM to ${member.user.tag}`);
  } catch (error) {
    console.log(`❗ Could not DM ${member.user.tag}`);
  }
});

client.login(process.env.TOKEN);