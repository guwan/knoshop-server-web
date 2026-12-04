import { useEffect, useState } from 'react';
import { App, Button, Empty, Form, Input, Modal, Space, Switch, Table, Tag, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { adminApi, type OsReleaseRow } from '../../services/api';

export function OsReleasesPage() {
  const { message, modal } = App.useApp();
  const [rows, setRows] = useState<OsReleaseRow[]>([]);
  const [keyword, setKeyword] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<OsReleaseRow>();
  const [form] = Form.useForm<OsReleaseRow>();

  const load = () => adminApi.osReleases().then(setRows).catch((error) => message.error(String(error)));
  useEffect(() => { load(); }, []);

  const save = async (row: OsReleaseRow) => {
    try {
      if (row.id) await adminApi.updateOsRelease(row.id, row);
      else await adminApi.createOsRelease(row);
      message.success('已保存，解析缓存已失效');
      setOpen(false);
      load();
    } catch (error) { message.error(String(error)); }
  };

  const columns: ColumnsType<OsReleaseRow> = [
    { title: '发行版', dataIndex: 'family', render: (value: string) => <Tag color="blue">{value}</Tag> },
    { title: '版本', dataIndex: 'version', render: (value: string) => <span className="app-mono">{value}</span> },
    { title: '架构', dataIndex: 'arch' },
    { title: '代号', dataIndex: 'codename', render: (value?: string) => value ?? '-' },
    { title: 'EOL', dataIndex: 'eolDate', render: (value?: string) => value ?? '-' },
    { title: '启用', dataIndex: 'enabled', render: (value: boolean, row) => <Switch checked={value} onChange={(next) => save({ ...row, enabled: next })} /> },
    {
      title: '操作', key: 'actions',
      render: (_: unknown, row) => (
        <Space size={0}>
          <Button type="link" onClick={() => { setEditing(row); form.setFieldsValue(row); setOpen(true); }}>编辑</Button>
          <Button type="link" danger onClick={() => modal.confirm({
            title: `删除 ${row.family} ${row.version}/${row.arch}？`,
            onOk: async () => { await adminApi.deleteOsRelease(row.id!); load(); }
          })}>删除</Button>
        </Space>
      )
    }
  ];

  const normalized = keyword.trim().toLowerCase();
  const dataSource = normalized
    ? rows.filter((row) => `${row.family} ${row.version} ${row.arch} ${row.codename ?? ''}`.toLowerCase().includes(normalized))
    : rows;

  return (
    <PageContainer
      header={{
        title: 'OS 矩阵',
        extra: [
          <Input
            key="search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索发行版 / 版本"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            style={{ width: 220 }}
          />,
          <Button key="add" type="primary" onClick={() => {
            setEditing(undefined);
            form.resetFields();
            form.setFieldsValue({ enabled: true, arch: 'x86_64' });
            setOpen(true);
          }}>新增 OS</Button>
        ]
      }}
      subTitle={`共 ${rows.length} 条 OS · ${rows.filter((row) => row.enabled).length} 条启用`}
      content="维护发行版、版本、架构与 EOL；停用后该行不参与解析"
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：EOL 日期仅作维护参考；停用的 OS 不会参与版本解析。
        </Typography.Text>
      ]}
    >
      <Table
        rowKey="id"
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 20, showTotal: (total) => `共 ${total} 条记录` }}
        locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={normalized ? '没有匹配的 OS' : '尚未录入 OS 版本'} /> }}
        scroll={{ x: 900 }}
      />
      <Modal
        title={editing ? '编辑 OS 版本' : '新增 OS 版本'}
        open={open}
        onCancel={() => setOpen(false)}
        destroyOnHidden
        onOk={async () => save(await form.validateFields())}
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item name="family" label="发行版" rules={[{ required: true }]}><Input placeholder="ubuntu" /></Form.Item>
          <Form.Item name="version" label="版本" rules={[{ required: true }]}><Input placeholder="26.04" /></Form.Item>
          <Form.Item name="arch" label="架构" rules={[{ required: true }]}><Input placeholder="x86_64 / arm64 / any" /></Form.Item>
          <Form.Item name="codename" label="代号"><Input /></Form.Item>
          <Form.Item name="eolDate" label="EOL 日期"><Input placeholder="YYYY-MM-DD" /></Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
}
