import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ButtonLink } from '../components/Button'
import { Title } from '../components/PageHeader'
import { t } from '../lib/i18n'

export function NotFound() {
  return (
    <div className="page py-24 text-center">
      <Title>{t('Page not found')}</Title>
      <h1 className="text-4xl">{t('This page doesn’t exist')}</h1>
      <p className="mx-auto mt-3 mb-7 max-w-md">{t('The address may be mistyped, or the page may have moved.')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">{t('Go to the home page')}</ButtonLink>
        <ButtonLink to="/explore" variant="secondary">
          {t('See public fact-checks')}
        </ButtonLink>
      </div>
    </div>
  )
}

export function ErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  return (
    <main className="page py-24 text-center">
      <Title>{t('Something went wrong')}</Title>
      <h1 className="text-4xl">{t('This page didn’t load')}</h1>
      <p className="mx-auto mt-3 mb-7 max-w-md">{t('Check your connection, then reload the page.')}</p>
      <a href="" className="link">
        {t('Reload')}
      </a>
    </main>
  )
}
