import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type SpeechAlternative = { transcript: string };
type SpeechResult = ArrayLike<SpeechAlternative>;
type SpeechEvent = { results: ArrayLike<SpeechResult> };
type SpeechErrorEvent = { error: string };
type SpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognition;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};
type Props = {
  onApply: (transcript: string) => void;
};

function isIPhone(): boolean {
  return /iPhone|iPod/i.test(navigator.userAgent);
}

function getSpeechRecognition(): SpeechRecognitionConstructor | undefined {
  const speechWindow = window as SpeechWindow;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

export function VoiceInput({ onApply }: Props) {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [isIPhoneDevice, setIsIPhoneDevice] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setIsIPhoneDevice(isIPhone());
    setIsSupported(Boolean(getSpeechRecognition()));

    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  function startRecognition() {
    const Recognition = getSpeechRecognition();

    if (!Recognition) {
      setMessage("تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "fa-IR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const value = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .filter(Boolean)
        .join(" ")
        .trim();

      setTranscript(value);
    };

    recognition.onerror = (event) => {
      setListening(false);
      setMessage(
        event.error === "not-allowed" || event.error === "service-not-allowed"
          ? "دسترسی به سرویس تشخیص گفتار امکان‌پذیر نیست. مجوز میکروفون و تنظیمات مرورگر را بررسی کنید."
          : `خطا در تشخیص گفتار: ${event.error}`,
      );
    };

    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setTranscript("");
    setMessage("در حال شنیدن... بین هر خدمت کمی مکث کنید.");
    setListening(true);

    try {
      recognition.start();
    } catch {
      setListening(false);
      setMessage("شروع تشخیص گفتار ممکن نشد. دوباره تلاش کنید.");
    }
  }

  function stopRecognition() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  if (isIPhoneDevice) {
    return (
      <Card>
        <CardContent className="space-y-2">
          <b className="text-sm">ثبت با ویس</b>
          <p
            className="rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-800"
            role="status"
          >
            قابلیت تشخیص گفتار در حال حاضر روی iPhone پشتیبانی نمی‌شود.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <b className="text-sm">ثبت با ویس</b>
            <p className="mt-1 text-xs text-slate-500">
              چند خدمت را پشت سر هم بیان کنید.
            </p>
          </div>

          {isSupported && (
            <Button
              size="sm"
              variant={listening ? "outline" : "primary"}
              onClick={listening ? stopRecognition : startRecognition}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
              {listening ? "توقف تشخیص" : "شروع تشخیص گفتار"}
            </Button>
          )}
        </div>

        {!isSupported && (
          <p
            className="rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-800"
            role="status"
          >
            تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود. لطفاً از مرورگر دیگری
            استفاده کنید.
          </p>
        )}

        {message && (
          <p className="text-xs leading-6 text-slate-500" role="status">
            {message}
          </p>
        )}

        {transcript && (
          <>
            <p className="rounded-xl bg-muted p-3 text-xs leading-6">
              {transcript}
            </p>
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  onApply(transcript);
                  stopRecognition();
                  setMessage("");
                  setTranscript("");
                }}
              >
                تبدیل به فهرست و ویرایش
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
