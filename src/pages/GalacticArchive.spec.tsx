import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GalacticArchive from './GalacticArchive';

afterEach(cleanup);
const setup = () => render(React.createElement(MemoryRouter, null, React.createElement(GalacticArchive)));
describe('Galactic archive', () => {
  it('finds files inside collapsed folders and previews their contents', () => {
    setup();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search archive' }), { target: { value: 'kyber' } });
    fireEvent.click(screen.getByRole('button', { name: 'kyber-crystal-index.json' }));
    expect(screen.getByText(/"origin": "Ilum"/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /rebel-alliance/ })).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search archive' }), { target: { value: 'missing-transmission' } });
    expect(screen.getByText('No transmissions found')).toBeTruthy();
  });
  it('collapses folders and keeps starred files available in their own tab', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Star file' }));
    fireEvent.click(screen.getByRole('button', { name: /Starred/ }));
    expect(screen.getByRole('button', { name: 'a-new-hope.md' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Unstar file' }));
    expect(screen.getByText('Your personal holocron')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /All files/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.queryByRole('button', { name: 'a-new-hope.md' })).toBeNull();
    expect(screen.getByRole('button', { name: /rebel-alliance/ }).getAttribute('aria-expanded')).toBe('false');
  });
});
