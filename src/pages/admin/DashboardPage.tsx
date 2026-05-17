import {
  CarOutlined,
  FileAddOutlined,
  GlobalOutlined,
  RiseOutlined,
  SendOutlined,
  ShopOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { Area, Pie } from '@ant-design/charts'
import { Button, Card, Col, Progress, Row, Space, Table, Tag, Typography, theme } from 'antd'
import { useTranslation } from 'react-i18next'

const { Title, Paragraph, Text } = Typography

type TrendPoint = { month: string; sales: number; orders: number }
type RecentOrder = { key: string; no: string; customer: string; market: string; amount: string; status: string }
type TodoItem = { key: string; title: string; deadline: string; level: 'high' | 'medium' | 'low' }
type RegionShare = { type: string; value: number }
type ActivityItem = { key: string; customer: string; action: string; timeAgo: string; initial: string }

const DashboardPage = () => {
  const { t } = useTranslation('common')
  const { token } = theme.useToken()
  const midRowCardHeight = 380
  const bottomRowCardHeight = 360
  const cardStyle = {
    background: token.colorBgContainer,
    borderRadius: 14,
    border: `1px solid ${token.colorBorderSecondary}`,
  }
  const subtleCardBody = {
    background: token.colorFillQuaternary,
  }

  const metrics = [
    {
      title: t('dashboard.metrics.revenue'),
      value: '$128,450',
      subtitle: t('dashboard.metrics.monthlyRevenue'),
      growth: '+21.5%',
    },
    {
      title: t('dashboard.metrics.orders'),
      value: '1,284',
      subtitle: t('dashboard.metrics.newOrders'),
      growth: '+8.3%',
    },
    {
      title: t('dashboard.metrics.inquiries'),
      value: '328',
      subtitle: t('dashboard.metrics.newInquiries'),
      growth: '-2.1%',
    },
    {
      title: t('dashboard.metrics.shipments'),
      value: '56',
      subtitle: t('dashboard.metrics.inTransit'),
      growth: '+15.6%',
    },
  ]

  const trendData: TrendPoint[] = [
    { month: 'Jan', sales: 48, orders: 35 },
    { month: 'Feb', sales: 62, orders: 42 },
    { month: 'Mar', sales: 58, orders: 46 },
    { month: 'Apr', sales: 74, orders: 54 },
    { month: 'May', sales: 81, orders: 60 },
    { month: 'Jun', sales: 88, orders: 66 },
    { month: 'Jul', sales: 95, orders: 71 },
    { month: 'Aug', sales: 102, orders: 79 },
  ]

  const recentOrders: RecentOrder[] = [
    { key: '1', no: 'TF-20260401', customer: 'Nordic Tech AB', market: 'EU / Sweden', amount: '$12,800', status: t('dashboard.status.completed') },
    { key: '2', no: 'TF-20260402', customer: 'PT Sinar Jaya', market: 'SEA / Indonesia', amount: '$8,420', status: t('dashboard.status.processing') },
    { key: '3', no: 'TF-20260403', customer: 'OOO Vostok', market: 'RU / Moscow', amount: '$17,350', status: t('dashboard.status.pending') },
  ]

  const todos: TodoItem[] = [
    { key: '1', title: t('dashboard.todos.followUp'), deadline: '18:00', level: 'high' },
    { key: '2', title: t('dashboard.todos.verifyPayment'), deadline: 'Today', level: 'medium' },
    { key: '3', title: t('dashboard.todos.updateCatalog'), deadline: 'Tomorrow', level: 'low' },
  ]

  const quickActions = [
    { key: 'new-inquiry', label: t('dashboard.bottom.quickActions.newInquiry'), icon: <FileAddOutlined /> },
    { key: 'send-quote', label: t('dashboard.bottom.quickActions.sendQuote'), icon: <SendOutlined /> },
    { key: 'add-product', label: t('dashboard.bottom.quickActions.addProduct'), icon: <ShopOutlined /> },
    { key: 'follow-customer', label: t('dashboard.bottom.quickActions.followCustomer'), icon: <TeamOutlined /> },
    { key: 'logistics', label: t('dashboard.bottom.quickActions.logistics'), icon: <CarOutlined /> },
    { key: 'settlement', label: t('dashboard.bottom.quickActions.settlement'), icon: <GlobalOutlined /> },
  ]

  const regionData: RegionShare[] = [
    { type: t('dashboard.bottom.region.na'), value: 35 },
    { type: t('dashboard.bottom.region.eu'), value: 28 },
    { type: t('dashboard.bottom.region.asia'), value: 22 },
    { type: t('dashboard.bottom.region.middleEast'), value: 10 },
    { type: t('dashboard.bottom.region.other'), value: 5 },
  ]

  const activities: ActivityItem[] = [
    { key: '1', customer: 'ABC Electronics', action: t('dashboard.bottom.activity.sentInquiry'), timeAgo: t('dashboard.bottom.activity.time.5m'), initial: 'A' },
    { key: '2', customer: 'Global Tech GmbH', action: t('dashboard.bottom.activity.viewedCatalog'), timeAgo: t('dashboard.bottom.activity.time.15m'), initial: 'G' },
    { key: '3', customer: 'Tokyo Imports', action: t('dashboard.bottom.activity.downloadedQuote'), timeAgo: t('dashboard.bottom.activity.time.1h'), initial: 'T' },
    { key: '4', customer: 'European Traders', action: t('dashboard.bottom.activity.createdOrder'), timeAgo: t('dashboard.bottom.activity.time.2h'), initial: 'E' },
  ]

  return (
    <div
      style={{
        background: token.colorBgLayout,
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${token.colorBorder}`,
      }}
    >
      <div style={{ marginBottom: 12 }}>
        <Title level={4} style={{ margin: 0, color: token.colorText }}>
          {t('dashboard.title')}
        </Title>
        <Paragraph style={{ marginBottom: 0, color: token.colorTextSecondary }}>
          {t('dashboard.subtitle')}
        </Paragraph>
      </div>

      <Row gutter={[12, 12]}>
        {metrics.map((metric) => (
          <Col xs={24} sm={12} lg={6} key={metric.title}>
            <Card
              bordered={false}
              style={{
                ...cardStyle,
              }}
            >
              <Space direction="vertical" size={4} style={{ width: '100%' }}>
                <Text style={{ color: token.colorTextSecondary }}>{metric.title}</Text>
                <Title level={3} style={{ margin: 0, color: token.colorText }}>
                  {metric.value}
                </Title>
                <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                  <Text style={{ color: token.colorTextSecondary }}>{metric.subtitle}</Text>
                  <Tag color={metric.growth.startsWith('-') ? 'error' : 'success'} bordered={false}>
                    {metric.growth}
                  </Tag>
                </Space>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[12, 12]} style={{ marginTop: 12 }} align="stretch">
        <Col xs={24} xl={16} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: midRowCardHeight,
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.trend.title')}</span>}
            extra={
              <Space>
                <Tag color="success">{t('dashboard.trend.sales')}</Tag>
                <Tag color="processing">{t('dashboard.trend.orders')}</Tag>
                <Button size="small" type="text" style={{ color: token.colorTextSecondary }}>
                  {t('dashboard.trend.viewDetail')}
                </Button>
              </Space>
            }
          >
            <Area
              data={trendData}
              xField="month"
              yField="sales"
              height={280}
            />
          </Card>
        </Col>

        <Col xs={24} xl={8} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: midRowCardHeight,
            }}
            styles={{
              body: {
                height: 'calc(100% - 57px)',
                display: 'flex',
                flexDirection: 'column',
                padding: 12,
                overflow: 'hidden',
              },
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.todayOps')}</span>}
          >
            <Space direction="vertical" style={{ width: '100%' }} size={16}>
              <div>
                <Text style={{ color: token.colorTextSecondary }}>{t('dashboard.responseRate')}</Text>
                <Progress percent={94} size="small" />
              </div>
              <div>
                <Text style={{ color: token.colorTextSecondary }}>{t('dashboard.profileCompleteness')}</Text>
                <Progress percent={86} size="small" />
              </div>
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <Text style={{ color: token.colorText }}>{t('dashboard.ops.todayTodo')}</Text>
                <Space direction="vertical" size={8} style={{ width: '100%', marginTop: 8 }}>
                  {todos.map((item) => (
                    <Card key={item.key} size="small" styles={{ body: { ...subtleCardBody, padding: 10 } }}>
                      <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                        <Text style={{ color: token.colorText }}>{item.title}</Text>
                        <Tag color={item.level === 'high' ? 'error' : item.level === 'medium' ? 'warning' : 'default'}>
                          {item.deadline}
                        </Tag>
                      </Space>
                    </Card>
                  ))}
                </Space>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[12, 12]} style={{ marginTop: 12 }} align="stretch">
        <Col xs={24} xl={16} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: bottomRowCardHeight,
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.recentOrders')}</span>}
          >
            <Table
              size="small"
              rowKey="key"
              pagination={false}
              dataSource={recentOrders}
              columns={[
                { title: t('dashboard.table.orderNo'), dataIndex: 'no' },
                { title: t('dashboard.table.customer'), dataIndex: 'customer' },
                { title: t('dashboard.table.market'), dataIndex: 'market' },
                { title: t('dashboard.table.amount'), dataIndex: 'amount' },
                {
                  title: t('dashboard.table.status'),
                  dataIndex: 'status',
                  render: (value: string) => <Tag color="processing">{value}</Tag>,
                },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: bottomRowCardHeight,
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.kpi.title')}</span>}
          >
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Card size="small" styles={{ body: { ...subtleCardBody, padding: 12 } }}>
                <Text style={{ color: token.colorTextSecondary }}>{t('dashboard.kpi.profit')}</Text>
                <Title level={4} style={{ margin: 0, color: token.colorText }}>
                  24.8%
                </Title>
              </Card>
              <Card size="small" styles={{ body: { ...subtleCardBody, padding: 12 } }}>
                <Text style={{ color: token.colorTextSecondary }}>{t('dashboard.kpi.fulfillment')}</Text>
                <Title level={4} style={{ margin: 0, color: token.colorText }}>
                  96.1%
                </Title>
              </Card>
              <Card size="small" styles={{ body: { ...subtleCardBody, padding: 12 } }}>
                <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                  <Text style={{ color: token.colorTextSecondary }}>{t('dashboard.kpi.growth')}</Text>
                  <RiseOutlined style={{ color: '#22c55e' }} />
                </Space>
                <Title level={4} style={{ margin: 0, color: token.colorText }}>
                  +12.4%
                </Title>
              </Card>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[12, 12]} style={{ marginTop: 12 }} align="stretch">
        <Col xs={24} xl={8} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: bottomRowCardHeight,
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.bottom.quickTitle')}</span>}
          >
            <Row gutter={[10, 10]}>
              {quickActions.map((item) => (
                <Col span={12} key={item.key}>
                  <Card
                    size="small"
                    hoverable
                    styles={{ body: { ...subtleCardBody, padding: 12 } }}
                  >
                    <Space direction="vertical" size={6}>
                      <span style={{ color: token.colorPrimary }}>{item.icon}</span>
                      <Text style={{ color: token.colorText, fontSize: 12 }}>{item.label}</Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col xs={24} xl={8} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: bottomRowCardHeight,
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.bottom.regionTitle')}</span>}
          >
            <Row gutter={8} align="middle">
              <Col span={14}>
                <Pie
                  data={regionData}
                  angleField="value"
                  colorField="type"
                  radius={0.9}
                  innerRadius={0.62}
                  legend={false}
                  height={200}
                  labels={false}
                />
              </Col>
              <Col span={10}>
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  {regionData.map((item) => (
                    <Space key={item.type} style={{ justifyContent: 'space-between', width: '100%' }}>
                      <Text style={{ color: token.colorTextSecondary }}>{item.type}</Text>
                      <Text style={{ color: token.colorText }}>{item.value}%</Text>
                    </Space>
                  ))}
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>

        <Col xs={24} xl={8} style={{ display: 'flex' }}>
          <Card
            bordered={false}
            style={{
              ...cardStyle,
              width: '100%',
              height: bottomRowCardHeight,
            }}
            styles={{
              body: {
                height: 'calc(100% - 57px)',
                display: 'flex',
                flexDirection: 'column',
                padding: 12,
                overflow: 'hidden',
              },
            }}
            title={<span style={{ color: token.colorText }}>{t('dashboard.bottom.activityTitle')}</span>}
            extra={<Text style={{ color: token.colorTextSecondary }}>{t('dashboard.bottom.activitySub')}</Text>}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: 2 }}>
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  {activities.map((item) => (
                    <Card key={item.key} size="small" styles={{ body: { ...subtleCardBody, padding: '10px 12px' } }}>
                      <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                        <Space>
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background: token.colorPrimaryBg,
                              color: token.colorPrimary,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 600,
                            }}
                          >
                            {item.initial}
                          </div>
                          <div>
                            <Text style={{ display: 'block', color: token.colorText }}>{item.customer}</Text>
                            <Text style={{ color: token.colorTextSecondary, fontSize: 12 }}>{item.action}</Text>
                          </div>
                        </Space>
                        <Text style={{ color: token.colorTextTertiary, fontSize: 12 }}>{item.timeAgo}</Text>
                      </Space>
                    </Card>
                  ))}
                </Space>
              </div>
              <Button block>{t('dashboard.bottom.viewAll')}</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DashboardPage
