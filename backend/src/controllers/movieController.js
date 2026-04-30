const Movie = require('../../models/Movie');

// @desc    Lấy tất cả phim
// @route   GET /api/movies
// @access  Public
exports.getMovies = async (req, res, next) => {
    try {
        const { status, genre, search } = req.query;
        let query = {};

        if (status) query.status = status;
        if (genre) query.genre = { $in: [genre] };
        if (search) query.title = { $regex: search, $options: 'i' };

        const movies = await Movie.find(query).sort({ releaseDate: -1 });
        res.status(200).json({ success: true, count: movies.length, data: movies });
    } catch (error) {
        next(error);
    }
};

// @desc    Lấy chi tiết một bộ phim
// @route   GET /api/movies/:id
// @access  Public
exports.getMovie = async (req, res, next) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy phim' });
        }
        res.status(200).json({ success: true, data: movie });
    } catch (error) {
        next(error);
    }
};

// @desc    Tạo phim mới (Admin)
// @route   POST /api/movies
// @access  Private/Admin
exports.createMovie = async (req, res, next) => {
    try {
        const movie = await Movie.create(req.body);
        res.status(201).json({ success: true, data: movie });
    } catch (error) {
        next(error);
    }
};

// @desc    Cập nhật phim
// @route   PUT /api/movies/:id
// @access  Private/Admin
exports.updateMovie = async (req, res, next) => {
    try {
        const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!movie) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy phim' });
        }
        res.status(200).json({ success: true, data: movie });
    } catch (error) {
        next(error);
    }
};

// @desc    Xóa phim
// @route   DELETE /api/movies/:id
// @access  Private/Admin
exports.deleteMovie = async (req, res, next) => {
    try {
        const movie = await Movie.findByIdAndDelete(req.params.id);
        if (!movie) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy phim' });
        }
        res.status(200).json({ success: true, message: 'Đã xóa phim thành công' });
    } catch (error) {
        next(error);
    }
};
