import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className = "",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const { t } = useTranslation();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={`m-auto max-h-[min(90vh,48rem)] w-[calc(100%-2rem)] max-w-xl rounded-3xl border border-white bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/50 ${className}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2 id={titleId} className="text-xl font-bold text-forest-900">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm leading-6 text-slate-600">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          aria-label={t("close")}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-5 sm:p-6">{children}</div>
      {footer && <div className="border-t border-slate-100 p-5 sm:p-6">{footer}</div>}
    </dialog>
  );
}

