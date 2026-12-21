import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Check, RotateCcw, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Modal from "../ui/Modal";

const OUTPUT_SIZE = 640;

export const canUseLiveCamera = () =>
  typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

// Live camera preview → square JPEG File handed to onCapture.
export default function CameraCaptureModal({ open, onClose, onCapture, onUploadInstead }) {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | starting | live | error
  const [snapshot, setSnapshot] = useState(null); // { file, url }

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const startStream = useCallback(async () => {
    stopStream();
    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setStatus("live");
    } catch {
      setStatus("error");
    }
  }, [stopStream]);

  useEffect(() => {
    if (!open) return undefined;
    setSnapshot(null);
    startStream();
    return stopStream;
  }, [open, startStream, stopStream]);

  useEffect(() => () => snapshot && URL.revokeObjectURL(snapshot.url), [snapshot]);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const side = Math.min(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext("2d");
    // Save the photo the way the mirrored preview showed it.
    context.translate(OUTPUT_SIZE, 0);
    context.scale(-1, 1);
    context.drawImage(
      video,
      (video.videoWidth - side) / 2,
      (video.videoHeight - side) / 2,
      side,
      side,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    );
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `profile-photo-${Date.now()}.jpg`, { type: "image/jpeg" });
      setSnapshot({ file, url: URL.createObjectURL(blob) });
      stopStream();
    }, "image/jpeg", 0.9);
  };

  const retake = () => {
    setSnapshot(null);
    startStream();
  };

  const close = () => {
    stopStream();
    onClose();
  };

  const footer = snapshot ? (
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="secondary" onClick={retake}>
        <RotateCcw size={17} aria-hidden="true" />{t("profilePage.retake")}
      </Button>
      <Button onClick={() => { onCapture(snapshot.file); close(); }}>
        <Check size={17} aria-hidden="true" />{t("profilePage.usePhoto")}
      </Button>
    </div>
  ) : (
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="ghost" onClick={close}>{t("profilePage.cancel")}</Button>
      {status === "error" ? (
        <Button onClick={() => { close(); onUploadInstead(); }}>
          <Upload size={17} aria-hidden="true" />{t("profilePage.uploadPhoto")}
        </Button>
      ) : (
        <Button onClick={capture} disabled={status !== "live"}>
          <Camera size={17} aria-hidden="true" />{t("profilePage.capture")}
        </Button>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={close}
      title={t("profilePage.cameraTitle")}
      description={t("profilePage.cameraDescription")}
      footer={footer}
    >
      <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-slate-900">
        {snapshot ? (
          <img src={snapshot.url} alt="" className="h-full w-full object-cover" />
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full -scale-x-100 object-cover"
            />
            {status === "live" && (
              <div
                className="pointer-events-none absolute inset-[12%] rounded-full border-2 border-dashed border-white/80 shadow-[0_0_0_999px_rgba(15,23,42,0.35)]"
                aria-hidden="true"
              />
            )}
            {status === "starting" && (
              <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-white" role="status">
                {t("profilePage.cameraStarting")}
              </p>
            )}
            {status === "error" && (
              <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm leading-6 text-white" role="alert">
                {t("profilePage.cameraError")}
              </p>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
