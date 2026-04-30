/**
 * Tests cho useWatchlist hook
 * Kiểm tra thêm/xóa/kiểm tra phim trong localStorage
 */
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useWatchlist } from '../hooks/useWatchlist';

// Mock localStorage
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: vi.fn((key) => store[key] || null),
        setItem: vi.fn((key, value) => { store[key] = value; }),
        removeItem: vi.fn((key) => { delete store[key]; }),
        clear: vi.fn(() => { store = {}; }),
    };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

const mockMovie = {
    slug: 'phim-test-1',
    name: 'Phim Test 1',
    thumb_url: 'test.jpg',
    year: 2024,
    episode_current: 'Tập 1',
};

const mockMovie2 = {
    slug: 'phim-test-2',
    name: 'Phim Test 2',
    thumb_url: 'test2.jpg',
    year: 2023,
    episode_current: 'Full',
};

describe('useWatchlist hook', () => {
    beforeEach(() => {
        localStorageMock.clear();
        vi.clearAllMocks();
    });

    it('✅ Khởi tạo với danh sách rỗng', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());
        expect(result.current.watchlist).toEqual([]);
    });

    it('✅ Tải watchlist từ localStorage khi khởi tạo', () => {
        const stored = JSON.stringify([mockMovie]);
        localStorageMock.getItem.mockReturnValueOnce(stored);

        const { result } = renderHook(() => useWatchlist());
        expect(result.current.watchlist).toHaveLength(1);
        expect(result.current.watchlist[0].slug).toBe('phim-test-1');
    });

    it('✅ Thêm phim vào watchlist', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());

        act(() => {
            result.current.addToWatchlist(mockMovie);
        });

        expect(result.current.watchlist).toHaveLength(1);
        expect(result.current.watchlist[0].slug).toBe('phim-test-1');
        expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('✅ Không thêm trùng nếu phim đã có trong watchlist', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());

        act(() => {
            result.current.addToWatchlist(mockMovie);
            result.current.addToWatchlist(mockMovie); // thêm lần 2
        });

        expect(result.current.watchlist).toHaveLength(1);
    });

    it('✅ Xóa phim khỏi watchlist', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());

        act(() => {
            result.current.addToWatchlist(mockMovie);
            result.current.addToWatchlist(mockMovie2);
        });

        act(() => {
            result.current.removeFromWatchlist('phim-test-1');
        });

        expect(result.current.watchlist).toHaveLength(1);
        expect(result.current.watchlist[0].slug).toBe('phim-test-2');
    });

    it('✅ isInWatchlist trả về true nếu phim đã lưu', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());

        act(() => {
            result.current.addToWatchlist(mockMovie);
        });

        expect(result.current.isInWatchlist('phim-test-1')).toBe(true);
        expect(result.current.isInWatchlist('phim-khong-ton-tai')).toBe(false);
    });

    it('✅ toggleWatchlist: thêm nếu chưa có, xóa nếu đã có', () => {
        localStorageMock.getItem.mockReturnValueOnce(null);
        const { result } = renderHook(() => useWatchlist());

        // Toggle thêm vào
        let wasAdded;
        act(() => {
            wasAdded = result.current.toggleWatchlist(mockMovie);
        });
        expect(wasAdded).toBe(true);
        expect(result.current.watchlist).toHaveLength(1);

        // Toggle xóa đi
        let wasRemoved;
        act(() => {
            wasRemoved = result.current.toggleWatchlist(mockMovie);
        });
        expect(wasRemoved).toBe(false);
        expect(result.current.watchlist).toHaveLength(0);
    });
});
