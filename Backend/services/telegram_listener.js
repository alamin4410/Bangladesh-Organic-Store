/**
 * Telegram Bot Auto-Connector and Dispatcher Daemon
 * Bangladesh Organic Store & Alamin AI Research
 */

const fs = require('fs');
const path = require('path');
const { sendTelegramNotification } = require('../telegram_bot_service');
const { PersonalAIResearcherAgent } = require('../agents/personal_ai_researcher');

const envPath = path.resolve(__dirname, '../.env');
const token = '9122171882:AAF6H-aviryWFgBNZeKK9AjsBu-8hCaPNfU';

let offset = 0;
let isDispatching = false;

async function checkTelegramUpdates() {
  try {
    const url = `https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&timeout=5`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.ok && Array.isArray(data.result) && data.result.length > 0) {
      for (const update of data.result) {
        offset = update.update_id + 1;
        const msg = update.message;
        if (!msg || !msg.chat) continue;

        const chatId = msg.chat.id;
        const senderName = msg.from?.first_name || 'Alamin';
        console.log(`[Telegram Listener] Received message from ${senderName} (Chat ID: ${chatId}): ${msg.text}`);

        // 1. Save TELEGRAM_CHAT_ID to Backend/.env
        try {
          let env = fs.readFileSync(envPath, 'utf8');
          if (!env.includes('TELEGRAM_CHAT_ID=')) {
            env += `\nTELEGRAM_CHAT_ID=${chatId}\n`;
          } else {
            env = env.replace(/TELEGRAM_CHAT_ID=.*/, `TELEGRAM_CHAT_ID=${chatId}`);
          }
          fs.writeFileSync(envPath, env);
          process.env.TELEGRAM_CHAT_ID = String(chatId);
          console.log(`[Telegram Listener] Successfully bound TELEGRAM_CHAT_ID=${chatId}`);
        } catch (e) {
          console.error('[Telegram Listener] Env save error:', e.message);
        }

        // 2. Send instant welcome message
        const welcomeMsg = `🎉 *অভিনন্দন ${senderName}!*\\n\\n` +
          `আল-আমিন এআই পার্সোনাল রিসার্চার বটের সাথে আপনার সংযোগ শতভাগ সফল হয়েছে।\\n` +
          `এখন থেকে প্রতি ৩ ঘণ্টা পর পর কোনো বাধা ছাড়াই স্বয়ংক্রিয়ভাবে ফ্রন্টিয়ার এআই গবেষণার ডাইজেস্ট আপনার টেলিগ্রামে পৌঁছে যাবে।\\n\\n` +
          `⚡ *মিস হওয়া গবেষণার বুলেটিন এখনই নিচে পাঠানো হচ্ছে...*`;

        await sendTelegramNotification(welcomeMsg, chatId);

        // 3. Dispatch live AI research briefing
        if (!isDispatching) {
          isDispatching = true;
          try {
            const agent = new PersonalAIResearcherAgent();
            await agent.dispatchDailyBriefing();
            console.log('[Telegram Listener] Dispatched latest AI research digest to Telegram!');
          } catch (dErr) {
            console.error('[Telegram Listener] Dispatch error:', dErr.message);
          } finally {
            isDispatching = false;
          }
        }
      }
    }
  } catch (err) {
    // Network or timeout ignore
  }
}

console.log('[Telegram Listener] Daemon started. Waiting for user to click /start...');
setInterval(checkTelegramUpdates, 3000);
checkTelegramUpdates();
