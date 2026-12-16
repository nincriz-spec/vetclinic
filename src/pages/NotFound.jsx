import { Link } from 'react-router-dom';
import { PageHeader, usePageTitle } from '../components/blocks.jsx';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <>
      <PageHeader title="Oops, this page" swash="ran off chasing a ball." eyebrow="Page not found">The page you’re looking for doesn’t exist or has moved.</PageHeader>
      <section className="section"><div className="container"><Link className="btn btn-primary" to="/">Go to the home page</Link></div></section>
    </>
  );
}
