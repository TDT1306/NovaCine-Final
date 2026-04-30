import React from 'react';

/**
 * Con trỏ chuột tối giản, không bong bóng, không hiệu ứng rườm rà.
 * Sử dụng CSS cursor chuẩn để đảm bảo độ nhạy 100%.
 */
const CustomCursor = () => {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      * {
        cursor: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 3L11.5 21L14.5 13.5L22 10.5L3 3Z' fill='white' stroke='black' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E"), auto !important;
      }
      
      a, button, [role="button"], .interactive, .movie-card {
        cursor: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 3V12M10 3C10 2.44772 9.55228 2 9 2C8.44772 2 8 2.44772 8 3V11M10 3C10 2.44772 10.4477 2 11 2C11.5523 2 12 2.44772 12 3V10M7 6V11M7 6C7 5.44772 6.55228 5 6 5C5.44772 5 5 5.44772 5 6V14C5 18.4183 8.58172 22 13 22H15C18.866 22 22 18.866 22 15V11C22 10.4477 21.5523 10 21 10C20.4477 10 20 10.4477 20 11V10C20 9.44772 19.5523 9 19 9C18.4477 9 18 9.44772 18 10V9C18 8.44772 17.5523 8 17 8C16.4477 8 16 8.44772 16 9V14M16 14L10 12' stroke='black' stroke-width='2' fill='white' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"), pointer !important;
      }

      .scanlines {
        display: none; /* Xoá nốt hiệu ứng sọc nếu anh thấy vướng */
      }
    `}} />
  );
};

export default CustomCursor;
