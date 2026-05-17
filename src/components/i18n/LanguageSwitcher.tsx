import { TranslationOutlined } from '@ant-design/icons'
import { Button, Typography, theme } from 'antd'
import { useTranslation } from 'react-i18next'
import type { SupportedLanguage } from '../../i18n'
import { supportedLanguages } from '../../i18n'

export const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation('common')
  const { token } = theme.useToken()
  const current = (
    supportedLanguages.find((lng) => i18n.resolvedLanguage?.startsWith(lng)) ?? 'en'
  ) as SupportedLanguage
  const nextLang: SupportedLanguage = current === 'zh' ? 'en' : 'zh'
  const label = current === 'zh' ? '中文' : 'EN'

  return (
    <Button
      size="small"
      onClick={() => {
        void i18n.changeLanguage(nextLang)
      }}
      aria-label={t('language')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 26,
        paddingInline: 8,
        borderRadius: 999,
        borderColor: token.colorBorderSecondary,
        color: token.colorTextSecondary,
        background: token.colorBgContainer,
      }}
    >
      <TranslationOutlined style={{ fontSize: 14 }} />
      <Typography.Text style={{ color: 'inherit', fontSize: 12, lineHeight: 1 }}>
        {label}
      </Typography.Text>
    </Button>
  )
}
