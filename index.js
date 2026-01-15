const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField, REST, Routes } = require('discord.js');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ]
});

const BLUE_COLOR = 0x1e00ff;

// ১. স্ল্যাশ কমান্ডের তালিকা (Slash Commands)
const commands = [
    { name: 'ping', description: 'বটের লেটেন্সি চেক করুন' },
    { name: 'info', description: 'বট সম্পর্কে জানুন' },
    { name: 'clear', description: 'মেসেজ ডিলিট করুন (মডারেটর)', options: [{ name: 'amount', type: 4, description: 'কয়টি মেসেজ?', required: true }] },
    { name: 'kick', description: 'মেম্বার কিক করুন', options: [{ name: 'user', type: 6, description: 'কাকে?', required: true }] }
];

// ২. কমান্ড রেজিস্টার করা (Slash Command Registration)
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}!`);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Successfully registered slash commands.');
    } catch (error) {
        console.error(error);
    }
});

// ৩. অটো-নিকনেম সিস্টেম (বাপ্পি এডিটজের মতো)
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // যদি চ্যানেলের নাম 'nickname-change' হয়
    if (message.channel.name === 'nickname-change') {
        try {
            await message.member.setNickname(message.content);
            message.reply(`আপনার নাম পরিবর্তন করে **${message.content}** রাখা হয়েছে!`);
        } catch (err) {
            console.log("Nickname change failed: Bot has lower role.");
        }
    }

    // ৪. সিকিউরিটি (Anti-Link)
    if (message.content.includes('http') && !message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        message.delete();
        message.channel.send(`${message.author}, আপনি এখানে লিঙ্ক দিতে পারবেন না!`);
    }

    // ৫. অটো রেসপন্স
    if (message.content.toLowerCase() === 'salam') {
        message.reply('Walaikum Assalam!');
    }
});

// ৬. ওয়েলকাম সিস্টেম
client.on('guildMemberAdd', (member) => {
    const welcomeChannel = member.guild.channels.cache.find(ch => ch.name === 'welcome');
    if (!welcomeChannel) return;

    const welcomeEmbed = new EmbedBuilder()
        .setTitle('স্বাগতম!')
        .setDescription(`${member} আমাদের সার্ভারে আপনাকে স্বাগতম। দয়া করে নিয়মগুলো মেনে চলুন!`)
        .setColor(BLUE_COLOR)
        .setThumbnail(member.user.displayAvatarURL());

    welcomeChannel.send({ embeds: [welcomeEmbed] });
});

// ৭. স্ল্যাশ কমান্ড হ্যান্ডলার
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'ping') {
        await interaction.reply(`Pong! Latency is ${client.ws.ping}ms`);
    }

    if (interaction.commandName === 'info') {
        const infoEmbed = new EmbedBuilder()
            .setTitle('ℹ️ Bot Information')
            .addFields(
                { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
                { name: 'Created By', value: 'Discord.js', inline: true }
            )
            .setColor(BLUE_COLOR);
        await interaction.reply({ embeds: [infoEmbed] });
    }

    if (interaction.commandName === 'clear') {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) return interaction.reply({ content: "আপনার অনুমতি নেই!", ephemeral: true });
        const amount = interaction.options.getInteger('amount');
        await interaction.channel.bulkDelete(amount);
        await interaction.reply({ content: `${amount} টি মেসেজ মুছে ফেলা হয়েছে!`, ephemeral: true });
    }
});

client.login(process.env.DISCORD_TOKEN);
