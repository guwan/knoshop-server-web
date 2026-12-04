import { useEffect, useState } from 'react';
import { App, Button, Empty, Input, Space, Switch, Table, Tag, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { adminApi } from '../../services/api';

type PackRow = { id: string; code: string; name: string; description?: string; enabled: boolean };

export function PacksPage() {
  const { message } = App.useApp();
  const [rows, setRows] = useState<PackRow[]>([]);
  const [keyword, setKeyword] = useState('');
  const [enabled, setEnabled] = useState<'all' | 'yes' | 'no'>('all');
  const load = () => adminApi.packs().then(setRows).catch((error) => message.error(String(error)));
  useEffect(() => { load(); }, []);

  const columns: ColumnsType<PackRow> = [
    { title: '代码', dataIndex: 'code', render: (value: string) => <Tag color="blue">{value}</Tag> },
    { title: '名称', dataIndex: 'name', render: (value: string) => <Typography.Text strong>{value}</Typography.Text> },
    { title: '描述', dataIndex: 'description', render: (value?: string) => value ?? '-' },
    { title: '启用', dataIndex: 'enabled', render: (value: boolean, row) => (
      <Switch checked={value} onChange={async (next) => {
        try { await adminApi.togglePack(row.id, next); message.success('已保存'); load(); }
        catch (error) { message.error(String(error)); }
      }} />
    ) }
  ];

  const normalized = keyword.trim().toLowerCase();
  const dataSource = rows.filter((row) => {
    const matchesKeyword = !normalized || `${row.code} ${row.name} ${row.description ?? ''}`.toLowerCase().includes(normalized);
    const matchesEnabled = enabled === 'all' || (enabled === 'yes' ? row.enabled : !row.enabled);
    return matchesKeyword && matchesEnabled;
  });

  return (
    <PageContainer
      header={{
        title: '服务包编排',
        extra: [
          <Input
            key="search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索服务包"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            style={{ width: 200 }}
          />,
          <Button key="reload" onClick={load}>刷新</Button>
        ]
      }}
      subTitle={`共 ${rows.length} 个服务包 · ${rows.filter((row) => row.enabled).length} 个启用`}
      content="只有启用且已发布的包参与解析；变更立即失效缓存"
      tabList={[
        { key: 'all', tab: '全部' },
        { key: 'yes', tab: '已启用' },
        { key: 'no', tab: '已停用' }
      ]}
      tabActiveKey={enabled}
      onTabChange={(key) => setEnabled(key as 'all' | 'yes' | 'no')}
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：停用服务包会立即影响执行体侧的“可安装”列表。
        </Typography.Text>
      ]}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <Table
          rowKey="id"
          dataSource={dataSource}
          columns={columns}
          pagination={{ pageSize: 20, showTotal: (total) => `共 ${total} 个服务包` }}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={normalized ? '没有匹配的服务包' : '尚未编排服务包'} /> }}
        />
      </Space>
    </PageContainer>
  );
}
