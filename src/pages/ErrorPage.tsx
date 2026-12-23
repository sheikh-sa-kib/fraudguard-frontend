import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ButtonLink } from '../components/Button'
import { Title } from '../components/PageHeader'

export function NotFound() {
  return (
    <div className="page py-24 text-center">
      <Title>Page not found</Title>
      <h1 className="text-4xl">This page doesn’t exist</h1>
      <p className="mx-auto mt-3 mb-7 max-w-md">The address may be mistyped, or the page may have moved.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">Go to the home page</ButtonLink>
        <ButtonLink to="/explore" variant="secondary">
          See public fact-checks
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
      <Title>Something went wrong</Title>
      <h1 className="text-4xl">This page didn’t load</h1>
      <p className="mx-auto mt-3 mb-7 max-w-md">Check your connection, then reload the page.</p>
      <a href="" className="link">
        Reload
      </a>
    </main>
  )
}
