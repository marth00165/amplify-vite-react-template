import { Link } from 'react-router-dom';
import styled from 'styled-components';

const ReaderPage = styled.div`
  height: 100dvh;
  min-height: 480px;
  display: flex;
  flex-direction: column;
  background: #f8f9fc;
  color: #fff;
  > header {
    background: #52528c;
    padding: 0.8rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem 1.5rem;
    font-size: 1rem;
  }
  a { color: #fff; font-weight: 600; text-decoration: underline; }
  a:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
  .edition { margin: 0; font-size: 0.875rem; }
  iframe { width: 100%; flex: 1; min-height: 0; border: 0; }
  @media (max-width: 600px) {
    > header { padding: 0.65rem 1rem; }
    .edition { flex-basis: 100%; order: 3; }
  }
`;

export default function Mahabharata() {
  return (
    <ReaderPage>
      <header>
        <Link to='/'>Home</Link>
        <p className='edition'>The Mahabharata · Expanded abridgment</p>
        <a href='/books/Mahabharata-Offline-Book.html' download>
          Download offline HTML
        </a>
      </header>
      {/* A separate document isolates every book style, script, and anchor. */}
      <iframe src='/books/mahabharata-reader.html' title='The Mahabharata expanded abridgment reader' />
    </ReaderPage>
  );
}
