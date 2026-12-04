import { useEffect, useState } from 'react';
import { Button, Empty, Input, Space, Table, Tag, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { SearchOutlined } from '@ant-design/icons';
import { adminApi, type AuditRow } from '../../services/api';

export function AuditLogsPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [keyword, setKeyword] = useState('');
  const load = () => adminApi.auditLogs().then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);

  const normalized = keyword.trim().toLowerCase();
  const dataSource = normalized
    ? rows.filter((row) => `${row.operator} ${row.action} ${row.target}`.toLowerCase().includes(normalized))
    : rows;

  return (
    <PageContainer
      header={{
        title: '审计日志',
        extra: [
          <Input
            key="search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索操作人 / 动作"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            style={{ width: 220 }}
          />,
          <Button key="reload" onClick={load}>刷新</Button>
        ]
      }}
      subTitle={`已加载 ${rows.length} 条记录`}
      content="所有写操作与解析请求均留痕；默认展示最近 100 条"
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：日志按时间倒序展示，关键词匹配操作人、动作与目标。
        </Typography.Text>
      ]}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <Table
          rowKey="id"
          dataSource={dataSource}
          pagination={{ pageSize: 20, showTotal: (total) => `共 ${total} 条日志` }}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={normalized ? '没有匹配的日志' : '暂无审计记录'} /> }}
          columns={[
            { title: '时间', dataIndex: 'ts', render: (value: string) => new Date(value).toLocaleString() },
            { title: '操作人', dataIndex: 'operator' },
            { title: '动作', dataIndex: 'action', render: (value: string) => <Tag color={value.includes('delete') ? 'error' : 'blue'}>{value}</Tag> },
            { title: '目标', dataIndex: 'target' },
            { title: '变更后', dataIndex: 'afterJson', render: (value?: string) => value
              ? <Typography.Text code ellipsis>{value.slice(0, 120)}</Typography.Text>
              : '-' }
          ]}
          scroll={{ x: 900 }}
        />
      </Space>
    </PageContainer>
  );
}
