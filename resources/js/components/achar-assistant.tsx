import { useHttp, usePage } from '@inertiajs/react';
import { Facebook, MessageCircle, Phone, Send, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ask } from '@/routes/assistant';
import { getHttpErrorMessage } from '@/lib/http-response';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type AssistantResponse = {
    answer?: string;
    message?: string;
};

export default function AcharAssistant() {
    const { locale, assistantEnabled, contactChannels } = usePage<{
        locale: StorefrontLocale;
        assistantEnabled: boolean;
        contactChannels: {
            whatsappNumber: string | null;
            messengerUrl: string | null;
        };
    }>().props;
    const { whatsappNumber, messengerUrl } = contactChannels;
    const [isOpen, setIsOpen] = useState(false);
    const [answer, setAnswer] = useState('');
    const request = useHttp<{ question: string }, AssistantResponse>({
        question: '',
    });
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const whatsappDigits = whatsappNumber?.replace(/\D/g, '');
    const whatsappUrl = whatsappDigits
        ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text('whatsappMessage'))}`
        : null;
    const facebookMessengerUrl = messengerUrl?.trim() || null;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!assistantEnabled) {
            setAnswer(text('assistantUnavailable'));

            return;
        }

        if (!request.data.question.trim()) {
            return;
        }

        setAnswer('');
        void request.post(ask.url(), {
            onSuccess: ({ answer: response }) => {
                setAnswer(response ?? text('assistantUnavailable'));
            },
            onHttpException: (response) => {
                setAnswer(
                    getHttpErrorMessage(response.data) ??
                        text('assistantUnavailable'),
                );
            },
            onNetworkError: () => {
                setAnswer(text('assistantUnavailable'));
            },
        });
    }

    return (
        <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
            {isOpen && (
                <section
                    aria-label={text('assistant')}
                    className="mb-3 grid max-h-[calc(100dvh-6rem)] w-[min(24rem,calc(100vw-2rem))] gap-3 overflow-y-auto rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-4 shadow-xl"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold">
                                {text('assistant')}
                            </h2>
                            <p className="mt-1 text-xs leading-5 text-[#806b58]">
                                {text('assistantIntro')}
                            </p>
                            {!assistantEnabled && (
                                <p
                                    role="status"
                                    className="mt-2 text-xs leading-5 text-[#a7462b]"
                                >
                                    {text('assistantUnavailable')}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label={text('closeMenu')}
                            className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-[#f1e9db]"
                        >
                            <X aria-hidden="true" size={16} />
                        </button>
                    </div>
                    <div className="grid gap-2">
                        <p className="text-xs font-semibold tracking-wide text-[#806b58] uppercase">
                            {text('contactOptions')}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {whatsappUrl ? (
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="grid min-h-16 content-center gap-1 rounded-xl border border-[#dce9df] bg-[#f3faf5] px-3 py-2 text-left transition-colors hover:border-[#25a85a]"
                                >
                                    <span className="flex items-center gap-2 text-sm font-semibold text-[#236c3b]">
                                        <span className="grid size-7 place-items-center rounded-full bg-[#25a85a] text-white">
                                            <Phone
                                                size={14}
                                                aria-hidden="true"
                                            />
                                        </span>
                                        WhatsApp
                                    </span>
                                    <span className="text-[11px] leading-4 text-[#617468]">
                                        {text('contactViaWhatsApp')}
                                    </span>
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    title={text('whatsappNotConfigured')}
                                    className="grid min-h-16 content-center gap-1 rounded-xl border border-[#e4dac9] bg-[#f7f3eb] px-3 py-2 text-left opacity-70"
                                >
                                    <span className="flex items-center gap-2 text-sm font-semibold text-[#236c3b]">
                                        <span className="grid size-7 place-items-center rounded-full bg-[#25a85a] text-white">
                                            <Phone
                                                size={14}
                                                aria-hidden="true"
                                            />
                                        </span>
                                        WhatsApp
                                    </span>
                                    <span className="text-[11px] leading-4 text-[#806b58]">
                                        {text('whatsappNotConfigured')}
                                    </span>
                                </button>
                            )}
                            {facebookMessengerUrl ? (
                                <a
                                    href={facebookMessengerUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="grid min-h-16 content-center gap-1 rounded-xl border border-[#dce4f7] bg-[#f3f6ff] px-3 py-2 text-left transition-colors hover:border-[#3678ee]"
                                >
                                    <span className="flex items-center gap-2 text-sm font-semibold text-[#1769e0]">
                                        <span className="grid size-7 place-items-center rounded-full bg-[#1769e0] text-white">
                                            <Facebook
                                                size={15}
                                                aria-hidden="true"
                                            />
                                        </span>
                                        Messenger
                                    </span>
                                    <span className="text-[11px] leading-4 text-[#687691]">
                                        {text('contactViaMessenger')}
                                    </span>
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    title={text('messengerNotConfigured')}
                                    className="grid min-h-16 content-center gap-1 rounded-xl border border-[#e4dac9] bg-[#f7f3eb] px-3 py-2 text-left opacity-70"
                                >
                                    <span className="flex items-center gap-2 text-sm font-semibold text-[#1769e0]">
                                        <span className="grid size-7 place-items-center rounded-full bg-[#1769e0] text-white">
                                            <Facebook
                                                size={15}
                                                aria-hidden="true"
                                            />
                                        </span>
                                        Messenger
                                    </span>
                                    <span className="text-[11px] leading-4 text-[#806b58]">
                                        {text('messengerNotConfigured')}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                    {answer && (
                        <p
                            aria-live="polite"
                            className="max-h-48 overflow-y-auto rounded-xl bg-[#f5efe4] p-3 text-sm leading-6"
                        >
                            {answer}
                        </p>
                    )}
                    <form onSubmit={submit} className="flex gap-2">
                        <input
                            value={request.data.question}
                            onChange={(event) =>
                                request.setData('question', event.target.value)
                            }
                            maxLength={2000}
                            placeholder={text('assistantPlaceholder')}
                            aria-label={text('assistantPlaceholder')}
                            className="h-11 min-w-0 flex-1 rounded-full border border-[#d9cbb8] bg-white px-4 text-sm outline-none focus:border-[#a7462b]"
                        />
                        <button
                            type="submit"
                            disabled={
                                request.processing ||
                                !request.data.question.trim() ||
                                !assistantEnabled
                            }
                            aria-label={text('send')}
                            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#4b281f] text-[#fff8e9] disabled:opacity-50"
                        >
                            <Send aria-hidden="true" size={17} />
                        </button>
                    </form>
                    {request.processing && (
                        <p role="status" className="text-xs text-[#806b58]">
                            {text('assistantLoading')}
                        </p>
                    )}
                </section>
            )}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-label={text('assistant')}
                className="ml-auto grid size-14 place-items-center rounded-full bg-[#a7462b] text-white shadow-lg transition-transform hover:scale-105"
            >
                {isOpen ? (
                    <X aria-hidden="true" size={22} />
                ) : (
                    <MessageCircle aria-hidden="true" size={22} />
                )}
            </button>
        </div>
    );
}
