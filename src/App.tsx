/**
 * 全局明/暗与主色由 main.tsx 中的 AppThemeProvider（antd ConfigProvider + theme 算法）提供，
 * 子页面无需再包一层。顶栏切主题请使用 <ThemeToggle />（见 AdminLayout / PublicLayout）。
 */
import { Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'
import ApprovalsPage from './pages/admin/ApprovalsPage'
import CompanyManagePage from './pages/admin/CompanyManagePage'
import ConsentLogPage from './pages/admin/ConsentLogPage'
import { CustomerListPage } from './pages/customer'
import DashboardPage from './pages/admin/DashboardPage'
import InquiryManagePage from './pages/admin/InquiryManagePage'
import MemberManagePage from './pages/admin/MemberManagePage'
import MenuManagePage from './pages/admin/MenuManagePage'
import ProductManagePage from './pages/admin/ProductManagePage'
import ProductCategoryTranslationManagePage from './pages/admin/ProductCategoryTranslationManagePage'
import ProductTranslationManagePage from './pages/admin/ProductTranslationManagePage'
import ProfilePage from './pages/admin/ProfilePage'
import QuotationManagePage from './pages/admin/QuotationManagePage'
import RoleManagePage from './pages/admin/RoleManagePage'
import SettingsPage from './pages/admin/SettingsPage'
import UserManagePage from './pages/admin/UserManagePage'
import VATRateManagePage from './pages/admin/VATRateManagePage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TenantApplyPage from './pages/TenantApplyPage'
import TenantSiteConfigPage from './pages/admin/TenantSiteConfigPage'
import TenantSiteNavMenuPage from './pages/admin/TenantSiteNavMenuPage'
import TenantPartnerCompanyPage from './pages/admin/TenantPartnerCompanyPage'
import TenantSiteCategoryManagePage from './pages/admin/TenantSiteCategoryManagePage'
import TenantSiteFooterModulesPage from './pages/admin/TenantSiteFooterModulesPage'
import TenantSiteHeroCarouselPage from './pages/admin/TenantSiteHeroCarouselPage'
import TenantSiteHomeSpotlightPage from './pages/admin/TenantSiteHomeSpotlightPage'
import TenantSiteFeaturedCardsPage from './pages/admin/TenantSiteFeaturedCardsPage'
import TenantSitePartnerShowcaseBlocksPage from './pages/admin/TenantSitePartnerShowcaseBlocksPage'
import TenantSitePartnerShowcaseItemsPage from './pages/admin/TenantSitePartnerShowcaseItemsPage'
import TenantSitePrivacyPolicyManagePage from './pages/admin/TenantSitePrivacyPolicyManagePage'
import TenantSiteProductManagePage from './pages/admin/TenantSiteProductManagePage'

const App = () => (
  <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/login"
        element={
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '48px 24px',
            }}
          >
            <LoginPage />
          </div>
        }
      />
      <Route
        path="/register"
        element={
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '48px 24px',
            }}
          >
            <RegisterPage />
          </div>
        }
      />
      <Route
        path="/tenant-apply"
        element={
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '48px 24px',
            }}
          >
            <TenantApplyPage />
          </div>
        }
      />
    </Route>

    <Route
      path="/admin"
      element={
        <RequireAuth>
          <AdminLayout />
        </RequireAuth>
      }
    >
      <Route index element={<DashboardPage />} />
      <Route path="account/profile" element={<ProfilePage />} />
      <Route path="companies" element={<CompanyManagePage />} />
      <Route path="members" element={<MemberManagePage />} />
      <Route path="products" element={<ProductManagePage />} />
      <Route path="inquiries" element={<InquiryManagePage />} />
      <Route path="customers" element={<CustomerListPage />} />
      <Route path="quotations" element={<QuotationManagePage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="settings/menus" element={<MenuManagePage />} />
      <Route path="settings/roles" element={<RoleManagePage />} />
      <Route path="settings/users" element={<UserManagePage />} />
      <Route path="settings/approvals" element={<ApprovalsPage />} />
      <Route path="settings/vat" element={<VATRateManagePage />} />
      <Route path="settings/consents" element={<ConsentLogPage />} />
      <Route path="settings/translations/products" element={<ProductTranslationManagePage />} />
      <Route path="settings/translations/categories" element={<ProductCategoryTranslationManagePage />} />
      <Route path="site/config" element={<TenantSiteConfigPage />} />
      <Route path="site/partners" element={<TenantPartnerCompanyPage />} />
      <Route path="site/categories" element={<TenantSiteCategoryManagePage />} />
      <Route path="site/products" element={<TenantSiteProductManagePage />} />
      <Route path="site/hero-carousel" element={<TenantSiteHeroCarouselPage />} />
      <Route path="site/home-spotlight" element={<TenantSiteHomeSpotlightPage />} />
      <Route path="site/featured-cards" element={<TenantSiteFeaturedCardsPage />} />
      <Route path="site/partner-showcase-blocks" element={<TenantSitePartnerShowcaseBlocksPage />} />
      <Route path="site/partner-showcase-items" element={<TenantSitePartnerShowcaseItemsPage />} />
      <Route path="site/privacy-policy" element={<TenantSitePrivacyPolicyManagePage />} />
      <Route path="site/footer" element={<TenantSiteFooterModulesPage />} />
      <Route path="site/nav-menus" element={<TenantSiteNavMenuPage />} />
    </Route>
  </Routes>
)

export default App
