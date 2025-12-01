const { Page, Service, GalleryAlbum, NewsArticle, ContactSubmission, User } = require('../../models');

// Get dashboard statistics
exports.getStats = async (req, res) => {
  try {
    // Count all entities
    const [
      pagesCount,
      servicesCount,
      albumsCount,
      articlesCount,
      contactsCount,
      usersCount,
      newContactsCount,
      todayViews
    ] = await Promise.all([
      Page.count(),
      Service.count(),
      GalleryAlbum.count(),
      NewsArticle.count(),
      ContactSubmission.count(),
      User.count(),
      ContactSubmission.count({ where: { is_read: false } }),
      // For views, you might want to track this separately
      Promise.resolve(0) // Placeholder for view tracking
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          pages: pagesCount,
          services: servicesCount,
          albums: albumsCount,
          articles: articlesCount,
          contacts: contactsCount,
          users: usersCount,
          newContacts: newContactsCount,
          todayViews: todayViews
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể lấy thống kê dashboard'
    });
  }
};

// Get recent activities
exports.getRecentActivities = async (req, res) => {
  try {
    // Get recent contacts
    const recentContacts = await ContactSubmission.findAll({
      order: [['created_at', 'DESC']],
      limit: 3,
      attributes: ['id', 'name', 'created_at']
    });

    // Get recent articles
    const recentArticles = await NewsArticle.findAll({
      order: [['updated_at', 'DESC']],
      limit: 3,
      attributes: ['id', 'title', 'updated_at']
    });

    // Combine and format activities
    const activities = [
      ...recentContacts.map(c => ({
        action: 'Liên hệ mới',
        item: c.name,
        time: c.created_at,
        type: 'contact'
      })),
      ...recentArticles.map(a => ({
        action: 'Cập nhật bài viết',
        item: a.title,
        time: a.updated_at,
        type: 'article'
      }))
    ];

    // Sort by time descending
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    res.json({
      success: true,
      data: activities.slice(0, 5)
    });
  } catch (error) {
    console.error('Recent activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể lấy hoạt động gần đây'
    });
  }
};
