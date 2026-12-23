import { useParams } from 'react-router'
import { Title } from '../components/PageHeader'
import { ErrorState } from '../components/States'
import { ApiError } from '../lib/contract'
import { localize } from '../lib/demo/bn'
import { findSample } from '../lib/demo/fixtures'
import { formatDate } from '../lib/format'
import { t, written } from '../lib/i18n'

/** Stands in for a real article so sample citations never point at made-up live URLs. */
export default function DemoEvidence() {
  const { reportId = '', sourceId } = useParams()
  const source = localize(findSample(reportId)?.report?.sources.find((item) => item.id === sourceId))
  if (!source) return <ErrorState error={new ApiError('not_found', '')} home="/explore" />
  return (
    <div className="page max-w-3xl pt-10 pb-20">
      <Title>{source.title}</Title>
      <p className="mb-8 rounded-control bg-tint p-4 font-medium text-brand">
        {t('This is a fictional source written for the demo. In a real report this link opens the original article.')}
      </p>
      <h1 className="text-4xl" {...written(source.title)}>
        {source.title}
      </h1>
      <p className="mt-2 text-muted">
        {source.publisher}, {source.publishedAt ? formatDate(source.publishedAt) : t('date not given')}
      </p>
      <p className="mt-6 text-lg">{source.note}</p>
    </div>
  )
}
