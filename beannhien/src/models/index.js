const { sequelize, Sequelize } = require('../config/database');

// Import model definitions
const UserModel = require('./User');
const MediaModel = require('./Media');
const PageModel = require('./Page');
const PageRevisionModel = require('./PageRevision');
const ServiceModel = require('./Service');
const GalleryAlbumModel = require('./GalleryAlbum');
const GalleryImageModel = require('./GalleryImage');
const FaqCategoryModel = require('./FaqCategory');
const FaqItemModel = require('./FaqItem');
const NewsCategoryModel = require('./NewsCategory');
const NewsArticleModel = require('./NewsArticle');
const NewsTagModel = require('./NewsTag');
const ContactSubmissionModel = require('./ContactSubmission');
const SettingModel = require('./Setting');
const MenuModel = require('./Menu');
const MenuItemModel = require('./MenuItem');
const ProductCategoryModel = require('./ProductCategory');
const ProductModel = require('./Product');
const RoleModel = require('./Role');
const PermissionModel = require('./Permission');
const RolePermissionModel = require('./RolePermission');

// Initialize models
const User = UserModel(sequelize);
const Media = MediaModel(sequelize);
const Page = PageModel(sequelize);
const PageRevision = PageRevisionModel(sequelize);
const Service = ServiceModel(sequelize);
const GalleryAlbum = GalleryAlbumModel(sequelize);
const GalleryImage = GalleryImageModel(sequelize);
const FaqCategory = FaqCategoryModel(sequelize);
const FaqItem = FaqItemModel(sequelize);
const NewsCategory = NewsCategoryModel(sequelize);
const NewsArticle = NewsArticleModel(sequelize);
const NewsTag = NewsTagModel(sequelize);
const ContactSubmission = ContactSubmissionModel(sequelize);
const Setting = SettingModel(sequelize);
const Menu = MenuModel(sequelize);
const MenuItem = MenuItemModel(sequelize);
const ProductCategory = ProductCategoryModel(sequelize);
const Product = ProductModel(sequelize);
const Role = RoleModel(sequelize);
const Permission = PermissionModel(sequelize);
const RolePermission = RolePermissionModel(sequelize);

// Collect all models
const models = {
  User,
  Media,
  Page,
  PageRevision,
  Service,
  GalleryAlbum,
  GalleryImage,
  FaqCategory,
  FaqItem,
  NewsCategory,
  NewsArticle,
  NewsTag,
  ContactSubmission,
  Setting,
  Menu,
  MenuItem,
  ProductCategory,
  Product,
  Role,
  Permission,
  RolePermission,
};

// Setup associations
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = {
  sequelize,
  Sequelize,
  ...models,
};
