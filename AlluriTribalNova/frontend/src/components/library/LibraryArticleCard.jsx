import { Bookmark, BookmarkCheck, BookOpen, ChevronUp, ExternalLink, Square, Volume2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Card from "../ui/Card";

export function articleSpeechText(item) {
  const sections = (item.sections || [])
    .map((section) => `${section.heading}. ${section.points.join(". ")}`)
    .join(". ");
  return [item.title, item.summary, sections].filter(Boolean).join(". ");
}

const iconButton = "inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600";

export default function LibraryArticleCard({
  item,
  category,
  topicLabels,
  expanded,
  onToggle,
  bookmarked,
  onBookmark,
  speaking,
  onListen,
  canListen,
  online,
}) {
  const { t } = useTranslation();
  const hasSections = item.sections?.some((section) => section.points.length);
  const bodyId = `library-article-${item.id}`;

  return (
    <Card className="flex flex-col !p-5">
      <div className="flex flex-wrap items-center gap-2">
        {category && <Badge variant="green">{category}</Badge>}
        {topicLabels.slice(0, 2).map((label) => <Badge key={label} variant="gray">{label}</Badge>)}
        {item.isPublished && <Badge variant="blue">{t("offlineLibraryPage.publishedScheme")}</Badge>}
        {item.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
      </div>

      <h3 className="mt-3 text-lg font-bold leading-snug text-forest-900">{item.title}</h3>
      {item.summary && <p className="mt-2 text-sm leading-6 text-slate-700">{item.summary}</p>}

      {expanded && hasSections && (
        <div id={bodyId} className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          {item.sections.filter((section) => section.points.length).map((section) => (
            <section key={section.heading}>
              <h4 className="text-sm font-bold text-forest-800">{section.heading}</h4>
              <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-700">
                {section.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        {hasSections && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={expanded ? bodyId : undefined}
            className={`${iconButton} bg-forest-700 text-white hover:bg-forest-800`}
          >
            {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <BookOpen size={16} aria-hidden="true" />}
            {expanded ? t("offlineLibraryPage.close") : t("offlineLibraryPage.read")}
          </button>
        )}
        {canListen && (
          <button
            type="button"
            onClick={onListen}
            aria-pressed={speaking}
            className={`${iconButton} ${speaking ? "bg-amber-100 text-amber-900" : "text-forest-800 hover:bg-forest-50"}`}
          >
            {speaking ? <Square size={15} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            {speaking ? t("offlineLibraryPage.stopListen") : t("offlineLibraryPage.listen")}
          </button>
        )}
        <button
          type="button"
          onClick={onBookmark}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? t("offlineLibraryPage.removeBookmark") : t("offlineLibraryPage.bookmark")}
          title={bookmarked ? t("offlineLibraryPage.removeBookmark") : t("offlineLibraryPage.bookmark")}
          className={`${iconButton} ${bookmarked ? "text-earth-700" : "text-slate-600 hover:bg-forest-50 hover:text-forest-800"}`}
        >
          {bookmarked ? <BookmarkCheck size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
          <span className="sr-only sm:not-sr-only">{bookmarked ? t("offlineLibraryPage.bookmarked") : t("offlineLibraryPage.bookmark")}</span>
        </button>
      </div>

      {(item.link?.url || item.to) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {item.link?.url && (
            <a
              href={item.link.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-forest-800 underline-offset-4 hover:underline"
            >
              {item.link.label || t("offlineLibraryPage.officialSource")}
              <ExternalLink size={14} aria-hidden="true" />
              {!online && <span className="font-normal text-slate-500">({t("offlineLibraryPage.needsInternet")})</span>}
            </a>
          )}
          {item.to && (
            <Link to={item.to} className="inline-flex min-h-9 items-center font-semibold text-forest-800 underline-offset-4 hover:underline">
              {t("offlineLibraryPage.openPage")} →
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}
