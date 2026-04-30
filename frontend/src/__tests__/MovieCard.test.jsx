/**
 * Tests cho MovieCard component
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import MovieCard from '../components/MovieCard';

const mockMovie = {
    slug: 'phim-test-hay',
    name: 'Phim Test Hay',
    thumb_url: 'poster.jpg',
    year: 2024,
    lang: 'Vietsub',
};

const renderCard = (movie = mockMovie) =>
    render(
        <MemoryRouter>
            <MovieCard movie={movie} />
        </MemoryRouter>
    );

describe('MovieCard component', () => {
    it('✅ Render tên phim đúng', () => {
        renderCard();
        expect(screen.getByText('Phim Test Hay')).toBeInTheDocument();
    });

    it('✅ Render năm phim đúng', () => {
        renderCard();
        expect(screen.getByText(/2024/)).toBeInTheDocument();
    });

    it('✅ Hiển thị rating mặc định đúng', () => {
        renderCard();
        expect(screen.getByText(/9\.0/)).toBeInTheDocument();
    });

    it('✅ Ảnh poster có alt text hợp lệ', () => {
        renderCard();
        const img = screen.getByRole('img');
        expect(img).toHaveAttribute('alt', 'Phim Test Hay');
        expect(img).toHaveAttribute('src', 'https://img.ophim.live/uploads/movies/poster.jpg');
    });

    it('✅ Link trỏ đúng tới trang chi tiết phim', () => {
        renderCard();
        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', '/movie/phim-test-hay');
    });

    it('✅ Hiển thị ngôn ngữ hoặc chất lượng phim', () => {
        renderCard();
        expect(screen.getByText(/Vietsub/)).toBeInTheDocument();
    });
});
