// lib/content/en.ts — textos largos en inglés: privacidad, términos, metodología y guías.
// Es la traducción de es.ts. Si hay alguna diferencia, vale la versión en español (ver legal.referenceNote).
import type { SiteContent } from "./types";

export const en: SiteContent = {
  updated: "2026-12-15",

  privacy: {
    title: "Privacy notice",
    intro:
      "A chat is about as personal as it gets. Here’s what happens to yours when you analyze it with Pattern Labs AI, with no fine print.",
    sections: [
      {
        h: "In short",
        list: [
          "Your file is read on your phone or computer. It is not uploaded in full to our servers.",
          "Only a sample of the chat goes to the AI, with names replaced by “Person A” and “Person B,” and with phone numbers, emails and links masked.",
          "We do not store your chat or your report on our servers.",
          "We do not sell data or use advertising cookies.",
          "You can delete what stays on your device whenever you want, with one button.",
        ],
      },
      {
        h: "Who is responsible for your data",
        p: [
          "The data controller responsible for processing your personal data is {legalName}{legalAddress}. For any privacy matter, write to {email}.",
        ],
      },
      {
        h: "What data we process",
        list: [
          "Your chat file: your browser reads it to count messages, times of day and the other numbers. The full file does not leave your device.",
          "The sample for the AI: excerpts of the chat (up to about 22,000 characters in the free version and 140,000 in Pro) with aliases instead of names, plus the numbers already calculated. Because chats are intimate, that sample may include sensitive data, for example about health, beliefs or sex life. We only process it with your express consent, which you give by checking the box before you choose your file.",
          "Your questions to the AI: the text you type, with the participants’ names replaced by aliases.",
          "Payment data: Stripe receives and processes it. We do not see or store your card; we receive the payment confirmation, the amount, the country and the email you entered when paying.",
          "A fingerprint of your chat: when you pay, we store alongside your purchase in Stripe an irreversible code calculated from the beginning of the sample. It is used to link your purchase to that chat and does not allow any message to be reconstructed.",
          "Technical data: your IP address (to show you prices in your currency and curb abuse), the type of device and where you came to the site from (for example, a TikTok link).",
        ],
      },
      {
        h: "What we use it for",
        p: ["Purposes that are necessary to provide the service:"],
        list: [
          "Calculating your numbers and writing your Wrapped and your report.",
          "Charging for the Pro report and checking that your purchase is valid.",
          "Answering your questions, requests and refunds.",
          "Preventing fraud and abuse of the service.",
        ],
        after: [
          "Purposes that are not necessary and that you can refuse: measuring in aggregate how the site is used in order to improve it, and writing to the email you purchased with to tell you about product news. If you do not want one of them, write to us at {email} and we will stop doing it. Refusing does not affect your service.",
        ],
      },
      {
        h: "Who else is involved",
        p: ["To operate, we use providers that process data on our behalf and under contract:"],
        list: [
          "OpenAI (United States): receives the sample without names in order to write the text. It does not use that data to train its models and may keep it for up to 30 days to detect abuse.",
          "Stripe: processes payments and may process data in the United States and other countries. It also processes data on its own account to prevent fraud, under its own privacy policy.",
          "Vercel (United States): hosts the site and gives us visit statistics without cookies.",
        ],
        after: [
          "This means your data may be processed outside your country. We have data processing agreements with these providers that include the safeguards required by law. We do not share your data with anyone else, unless a competent authority orders it.",
        ],
      },
      {
        h: "How long we keep it",
        list: [
          "On our servers: the sample and the report are processed on the spot and are not stored. Technical logs hold counts, never the content of the chat.",
          "On your device: your chat and your result are stored in the browser for 7 days so you do not have to upload it again. You can delete them sooner with “Delete my data from this device.”",
          "At Stripe: your purchase data is kept for as long as tax and fraud-prevention laws require.",
        ],
      },
      {
        h: "Cookies and local storage",
        p: [
          "We do not use advertising cookies or cross-site tracking cookies. Visit statistics work without cookies. We do use your browser’s storage for things you ask for: remembering your analysis for 7 days, remembering your purchase and knowing which campaign you came from during that visit.",
        ],
      },
      {
        h: "Your rights",
        p: [
          "You can ask for access to your data, ask us to correct it, delete it or stop using it, and withdraw your consent at any time. Write to {email} telling us what you need and which email you purchased with, if you made a purchase. We will reply within a maximum of 20 business days, at no cost.",
          "In Mexico you can also go to the data protection authority, currently the Secretaría Anticorrupción y Buen Gobierno (Mexico’s Ministry of Anti-Corruption and Good Governance). If you live in the European Union, you also have the right to data portability and to lodge a complaint with your supervisory authority; in Spain, that is the Agencia Española de Protección de Datos (the Spanish Data Protection Agency).",
        ],
      },
      {
        h: "If someone analyzed a chat you appear in",
        p: [
          "Whoever uploads a chat is a participant in it, but the conversation is yours too. That is why we replace names with aliases before the sample leaves the device, we do not store the chat, and we prohibit using the service to monitor or expose another person. If you believe someone used it to harm you, write to us at {email} and we will look into it.",
        ],
      },
      {
        h: "Minors",
        p: ["The service is only for people aged 18 or over. We do not knowingly process data from minors."],
      },
      {
        h: "Changes to this notice",
        p: ["If we change something important, we will publish it here with its date. If the change affects how we use your sensitive data, we will ask for your consent again."],
      },
    ],
  },

  terms: {
    title: "Terms and conditions",
    intro: "The rules for using Pattern Labs AI, in plain language.",
    sections: [
      {
        h: "What it is and what it isn’t",
        p: [
          "Pattern Labs AI analyzes an exported WhatsApp chat and shows you numbers and a reading written by AI. It is offered by {legalName}{legalAddress}. Contact: {email}.",
          "It is a tool for self-knowledge and entertainment. It is not therapy, a diagnosis, psychological or legal advice, or proof of anything. A chat is not the whole relationship, and the AI can be wrong. Do not make important decisions based on this report alone.",
        ],
      },
      {
        h: "Who can use it",
        list: [
          "You must be 18 or older.",
          "You may only analyze chats that you take part in.",
          "You may not use the service to monitor, harass, threaten, extort or expose another person, or to publish other people’s messages without permission.",
          "You may not use automated programs to abuse the free analysis or try to get around payment.",
        ],
      },
      {
        h: "Price and payment",
        list: [
          "The free Wrapped costs nothing and does not require an account.",
          "The Pro report is a one-time payment per chat. It is not a subscription and there are no recurring charges.",
          "The price you see before paying is the total, in the currency shown. Payment is processed by Stripe.",
          "Each purchase covers the number of chats and of questions to the AI stated in the plan. The plan with Coach lets you ask questions for 7 days, with a reasonable usage limit per day.",
          "The report is delivered on screen as soon as payment is confirmed.",
        ],
      },
      {
        h: "Refunds",
        p: [
          "If the report is not useful to you, write to us at {email} within 14 days of your purchase and we will return your money to the same payment method. If you do not receive your report because of a failure on our side, we will fix it or refund you. These commitments are in addition to the rights the law of your country gives you as a consumer; they do not replace them.",
        ],
      },
      {
        h: "Your content",
        p: [
          "The chat belongs to you and to the people who take part in it. You authorize us to process the sample without names only to generate your analysis. The details are in the Privacy notice.",
          "The cards for sharing carry initials and numbers. What you publish with them is your responsibility.",
        ],
      },
      {
        h: "Availability and liability",
        p: [
          "We do our best to keep the service working at all times, but it may fail or change. If a failure on our side prevents you from receiving something you paid for, you are entitled to have it replaced or to a refund. Beyond that, and to the extent the law allows, we are not liable for decisions you make based on the analysis. None of this limits the rights you have as a consumer that cannot be waived.",
        ],
      },
      {
        h: "Governing law",
        p: [
          "These terms are governed by the laws of Mexico. If you are a consumer, you keep the protection of the laws of your country of residence and can turn to its authorities and courts. In Mexico, the consumer authority is Profeco.",
        ],
      },
      {
        h: "Changes",
        p: ["We may update these terms. The version in force is the one published here with its date. Changes do not affect purchases already made."],
      },
    ],
  },

  method: {
    title: "How we calculate each number",
    intro:
      "The numbers in your Wrapped aren’t made up by the AI: they’re counted with code, in your browser, from your file. Here’s how.",
    sections: [
      {
        h: "What the engine reads",
        p: [
          "Your file has one line per message with the date, the time, who sent it and the text. The engine recognizes the iPhone and Android formats, 12-hour and 24-hour clocks, and dates in day-month or month-day order. System notices (for example, the encryption one) don’t count as messages.",
          "If your chat has messages from this year, your Wrapped covers only this year. If not, it covers the whole history.",
        ],
      },
      {
        h: "Messages and words",
        list: [
          "A message is anything someone sent: text, photo, voice note or sticker. Each one counts as one.",
          "Who texts more: each person’s messages divided by the total.",
          "Words per message: the average across each person’s text messages.",
        ],
      },
      {
        h: "Conversations, initiative and replies",
        list: [
          "A new conversation starts with the first message after 6 hours of silence. Whoever sends it started it.",
          "Reply time: how long one person takes to answer after the other wrote. We use the median, not the average, so that a single late reply doesn’t skew it. We don’t count silences longer than 6 hours.",
          "Unanswered question: a message with a question mark that nobody replied to within 6 hours.",
          "Double texting: writing again after 20 minutes without getting a reply.",
        ],
      },
      {
        h: "Streaks, silences and times of day",
        list: [
          "Streak: days in a row with at least one message from anyone.",
          "Silence: days in a row without any messages.",
          "Peak hour: the hour of the day with the most messages, according to the clock of the phone that exported the chat.",
        ],
      },
      {
        h: "Affection, laughs and emojis",
        list: [
          "Affection: messages with “I love you,” “love you,” “ily” and similar phrases.",
          "Laughs: messages with haha, hehe, lol or laughing emojis.",
          "Emojis: each emoji is counted separately.",
        ],
      },
      {
        h: "Pattern Score",
        p: [
          "It’s a score from 0 to 100 for the communication in that chat. It measures what happens in the conversation, not what the relationship is worth. It combines five parts:",
        ],
        list: [
          "Reciprocity (35%): how evenly the texting, starting and replying are shared.",
          "Warmth (20%): affection, laughs and greetings from both sides.",
          "Attention (20%): how fast you reply to each other and how much you ask each other.",
          "Consistency (15%): how many days you talk and how many long silences there are.",
          "Trend (10%): whether the pace is going up or down.",
        ],
        after: ["The AI can move the score a few points depending on what it reads in the sample. It never decides it on its own."],
      },
      {
        h: "Who’s more invested",
        p: [
          "An index from 0 to 100 that compares six behaviors: who starts, who replies faster, who writes more, who asks more, who shows more affection and who double texts. It measures what each person does in the chat, not what they feel.",
        ],
      },
      {
        h: "Archetype",
        p: [
          "The archetype comes from rules applied to your numbers. First we check the strongest dynamics (for example, whether the same person almost always starts or whether the pace dropped a lot), and then the overall tone (laughs, affection, times of day). They’re labels to talk about, not clinical categories.",
        ],
      },
      {
        h: "What the AI does",
        p: [
          "The AI receives your numbers, already calculated, and a sample of the chat without names, spread across the whole history. With that it writes the patterns, the strengths, the risks and the recommendations. Every quote shown as evidence is checked against the sample: if the phrase isn’t in the chat word for word, it isn’t shown.",
          "In very long chats the AI doesn’t read every message. In your report we tell you what percentage it read. The numbers do come from the whole chat.",
        ],
      },
      {
        h: "Limits",
        list: [
          "A chat doesn’t include calls, what you say in person or other chats.",
          "Sarcasm, inside jokes and voice notes can confuse the AI.",
          "If the chat shows signs of violence or of someone going through a very hard time, we remove the jokes and the score and show you helplines for your country.",
        ],
      },
    ],
  },

  guidesTitle: "Guides",
  guidesIntro: "Short answers to the questions we get the most.",
  guides: [
    {
      slug: "como-exportar-chat-whatsapp",
      title: "How to export a WhatsApp chat on iPhone and Android",
      description: "Step by step: how to export your WhatsApp chat to a file on iPhone and Android, without photos or voice notes.",
      intro: "Exporting a chat takes less than a minute and doesn’t notify anyone. Here’s how to do it on each phone.",
      sections: [
        {
          h: "On iPhone",
          steps: [
            "Open the chat and tap the contact or group name at the top.",
            "Scroll to the bottom and tap “Export chat.”",
            "Choose “Without media.” That keeps the file small, with only the messages.",
            "Tap “Save to Files.” WhatsApp gives you a .zip file.",
          ],
        },
        {
          h: "On Android",
          steps: [
            "Open the chat and tap the three dots in the top right.",
            "Tap “More,” then “Export chat.”",
            "Choose “Without media.”",
            "Save it to Drive or to your files. WhatsApp gives you a .txt file.",
          ],
        },
        {
          h: "Common questions",
          list: [
            "Does the other person find out? No. WhatsApp doesn’t send any notification when you export.",
            "Does anything get deleted? No. Exporting only creates a copy; your chat stays the same.",
            "Why without media? Because with photos and videos the file can weigh hundreds of megabytes, and analyzing the conversation only takes the messages.",
            "Does it work from a computer? WhatsApp Web and the Windows and Mac apps also let you export the chat. If that file doesn’t read well here, export it from your phone.",
          ],
        },
      ],
    },
    {
      slug: "quien-escribe-mas-whatsapp",
      title: "How to see who texts more in a WhatsApp chat",
      description: "WhatsApp doesn’t tell you who sends more messages in a chat. Here’s how to see it in seconds, with the exact percentage.",
      intro: "WhatsApp doesn’t have that stat, but your exported chat has everything needed to work it out.",
      sections: [
        {
          h: "The quick way",
          steps: [
            "Export the chat without media from WhatsApp.",
            "Upload it to Pattern Labs AI. It’s read on your phone.",
            "In seconds you see each person’s percentage of the messages, how many words they write per message and who starts more conversations.",
          ],
        },
        {
          h: "What the number means",
          p: [
            "Someone texting more doesn’t mean they care more. Some people send ten short messages where others send one long one. That’s why it’s worth also looking at who starts the conversations and how long each person takes to reply: together, those three things tell the story much better.",
          ],
        },
      ],
    },
    {
      slug: "wrapped-de-whatsapp",
      title: "How to make a WhatsApp Wrapped for your chat",
      description: "Make a year in review of your WhatsApp chat: messages, peak hours, streaks, emojis and your relationship archetype.",
      intro: "Your music gets a year in review. Your chat can have one too.",
      sections: [
        {
          h: "What’s in a chat Wrapped",
          list: [
            "How many messages you exchanged this year and who texted more.",
            "Your peak hour, your longest streak and your emoji.",
            "How many times you said “I love you” and who said it first.",
            "Your chat’s archetype and a score from 0 to 100.",
          ],
        },
        {
          h: "How to do it",
          steps: [
            "Export the chat without media from WhatsApp.",
            "Choose the file in Pattern Labs AI. You don’t need an account.",
            "Tap through the slides like stories and share the card you like best. The cards carry initials and numbers, never messages.",
          ],
        },
        {
          h: "For couples, friends and groups",
          p: [
            "Each kind of chat gets its own Wrapped. With your partner you see who texts first; with your best friend, who laughs more; in the family group chat there are awards for everyone, from the group’s engine to the ghost.",
          ],
        },
      ],
    },
  ],
};
