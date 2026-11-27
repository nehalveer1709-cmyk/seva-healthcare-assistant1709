import type { Lang } from './i18n';
import type { Doctor, Hospital } from './types';

export interface AssistantContext {
  hospitals: Hospital[];
  doctors: Doctor[];
  lastToken?: number | null;
  nowServing?: number | null;
  onNavigate: (page: 'home' | 'book' | 'queue' | 'doctors' | 'patient' | 'admin') => void;
  onPrefillBooking?: (department?: string, hospitalName?: string) => void;
}

interface Intent {
  keys: RegExp;
  reply: (ctx: AssistantContext) => string;
  navigate?: AssistantContext['onNavigate'] extends (p: infer P) => void ? P : never;
}

const intents: Record<Lang, Intent[]> = {
  en: [
    {
      keys: /(book|appointment|schedule|register)/i,
      reply: () =>
        'I can help you book an appointment. Opening the booking page — choose your hospital, department and time slot.',
      navigate: 'book',
    },
    {
      keys: /(queue|token|waiting|turn|number)/i,
      reply: (ctx) =>
        typeof ctx.nowServing === 'number'
          ? `The queue is currently serving token number ${ctx.nowServing}. Opening the queue status page.`
          : 'Opening the queue status page where you can see the live token status.',
      navigate: 'queue',
    },
    {
      keys: /(doctor|available|availability|specialist|opd)/i,
      reply: (ctx) => {
        const available = ctx.doctors.filter((d) => d.available);
        return `There are ${available.length} doctors available today across ${ctx.hospitals.length} hospitals. Opening the doctor availability page for details.`;
      },
      navigate: 'doctors',
    },
    {
      keys: /(hospital|where|address|near|bhopal)/i,
      reply: (ctx) => {
        const list = ctx.hospitals
          .map((h) => `${h.name} in ${h.city}, OPD timings ${h.opd_timings}`)
          .join('. ');
        return `Partner hospitals in the Bhopal pilot include: ${list}.`;
      },
    },
    {
      keys: /(my|dashboard|status|appointment status)/i,
      reply: () => 'Opening your patient dashboard where you can look up your appointments by phone number.',
      navigate: 'patient',
    },
    {
      keys: /(hello|hi|hey|namaste|help|start)/i,
      reply: () =>
        'Hello! I am SEVA, your healthcare assistant. I can help you book an appointment, check the queue, or find an available doctor. What would you like to do?',
    },
  ],
  hi: [
    {
      keys: /(बुक|अपॉइंटमेंट|समय|रजिस्टर|बुकिंग)/i,
      reply: () =>
        'मैं अपॉइंटमेंट बुक करने में मदद कर सकता हूँ। बुकिंग पेज खोल रहा हूँ — अस्पताल, विभाग और समय चुनें।',
      navigate: 'book',
    },
    {
      keys: /(क्यू|टोकन|इंतज़ार|नंबर|लाइन)/i,
      reply: (ctx) =>
        typeof ctx.nowServing === 'number'
          ? `क्यू में अभी टोकन नंबर ${ctx.nowServing} चल रहा है। क्यू स्थिति पेज खोल रहा हूँ।`
          : 'क्यू स्थिति पेज खोल रहा हूँ जहाँ आप लाइव टोकन देख सकते हैं।',
      navigate: 'queue',
    },
    {
      keys: /(डॉक्टर|उपलब्ध|विशेषज्ञ|ओपीडी)/i,
      reply: (ctx) => {
        const available = ctx.doctors.filter((d) => d.available);
        return `${ctx.hospitals.length} अस्पतालों में आज ${available.length} डॉक्टर उपलब्ध हैं। विवरण के लिए डॉक्टर उपलब्धता पेज खोल रहा हूँ।`;
      },
      navigate: 'doctors',
    },
    {
      keys: /(अस्पताल|कहाँ|पता|पास|भोपाल)/i,
      reply: (ctx) => {
        const list = ctx.hospitals
          .map((h) => `${h.name}, ${h.city}, ओपीडी समय ${h.opd_timings}`)
          .join('. ');
        return `भोपाल पायलट के सहयोगी अस्पताल: ${list}।`;
      },
    },
    {
      keys: /(मेरा|डैशबोर्ड|स्थिति|अपॉइंटमेंट की जानकारी)/i,
      reply: () => 'आपका डैशबोर्ड खोल रहा हूँ जहाँ फ़ोन नंबर से अपॉइंटमेंट खोज सकते हैं।',
      navigate: 'patient',
    },
    {
      keys: /(नमस्ते|नमस्कार|हैलो|हाय|मदद|शुरू)/i,
      reply: () =>
        'नमस्ते! मैं सेवा हूँ, आपका स्वास्थ्य सहायक। मैं अपॉइंटमेंट बुक करने, क्यू देखने या डॉक्टर खोजने में मदद कर सकता हूँ। आप क्या करना चाहेंगे?',
    },
  ],
};

export function getAssistantReply(text: string, lang: Lang, ctx: AssistantContext): string {
  for (const intent of intents[lang]) {
    if (intent.keys.test(text)) {
      const reply = intent.reply(ctx);
      if (intent.navigate) ctx.onNavigate(intent.navigate);
      return reply;
    }
  }
  return lang === 'hi'
    ? 'क्षमा करें, मैं समझ नहीं पाया। आप अपॉइंटमेंट बुक करने, क्यू देखने या डॉक्टर खोजने के बारे में पूछ सकते हैं।'
    : 'Sorry, I did not understand. You can ask about booking an appointment, checking the queue, or finding a doctor.';
}
