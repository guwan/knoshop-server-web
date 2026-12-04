import { useEffect, useState } from 'react';
import { App, Button, Empty, Form, Input, Modal, Select, Space, Switch, Table, Tag, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { adminApi, type OsReleaseRow, type SoftwareVersionRow } from '../../services/api';

const methods = ['apt', 'yum', 'apk', 'tarball', 'binary', 'bundled'];

export function SoftwareVersionsPage() {
  const { message, modal } = App.useApp();
  const [rows, setRows] = useState<SoftwareVersionRow[]>([]);
  const [oses, setOses] = useState<OsReleaseRow[]>([]);
  const [keyword, setKeyword] = useState('');
  const [published, setPublished] = useState<'all' | 'yes' | 'no'>('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SoftwareVersionRow>();
  const [form] = Form.useForm<SoftwareVersionRow>();

  const load = () => Promise.all([adminApi.softwareVersions(), adminApi.osReleases()])
    .then(([versions, osRows]) => { setRows(versions); setOses(osRows); })
    .catch((error) => message.error(String(error)));
  useEffect(() => { load(); }, []);

  const save = async (row: SoftwareVersionRow) => {
    try {
      if (row.id) await adminApi.updateSoftwareVersion(row.id, row);
      else await adminApi.createSoftwareVersion(row);
      message.success('已保存');
      setOpen(false);
      load();
    } catch (error) { message.error(String(error)); }
  };

  const osLabel = (id: string) => {
    const os = oses.find((item) => item.id === id);
    return os ? `${os.family} ${os.version}/${os.arch}` : id.slice(0, 8);
  };

  const columns: ColumnsType<SoftwareVersionRow> = [
    { title: '软件', dataIndex: 'softwareKey', render: (value: string) => <Tag>{value}</Tag> },
    { title: 'OS', dataIndex: 'osReleaseId', render: (value: string) => osLabel(value) },
    { title: '版本', dataIndex: 'version', render: (value: string) => <span className="app-mono">{value}</span> },
    { title: '方式', dataIndex: 'method', render: (value: string) => <Tag color="cyan">{value}</Tag> },
    { title: '来源', dataIndex: 'source' },
    { title: '发布', dataIndex: 'published', render: (value: boolean, row) => <Switch checked={value} onChange={(next) => save({ ...row, published: next })} /> },
    {
      title: '操作', key: 'actions',
      render: (_: unknown, row) => (
        <Space size={0}>
          <Button type="link" onClick={() => { setEditing(row); form.setFieldsValue(row); setOpen(true); }}>编辑</Button>
          <Button type="link" danger onClick={() => modal.confirm({
            title: '删除该版本？',
            onOk: async () => { await adminApi.deleteSoftwareVersion(row.id!); load(); }
          })}>删除</Button>
        </Space>
      )
    }
  ];

  const normalized = keyword.trim().toLowerCase();
  const dataSource = rows.filter((row) => {
    const matchesKeyword = !normalized || `${row.softwareKey} ${row.version} ${row.source} ${osLabel(row.osReleaseId)}`.toLowerCase().includes(normalized);
    const matchesPublished = published === 'all' || (published === 'yes' ? row.published : !row.published);
    return matchesKeyword && matchesPublished;
  });

  return (
    <PageContainer
      header={{
        title: '软件与版本',
        extra: [
          <Input
            key="search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索软件 / 版本"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            style={{ width: 200 }}
          />,
          <Button key="add" type="primary" onClick={() => {
            setEditing(undefined);
            form.resetFields();
            form.setFieldsValue({ method: 'tarball', published: true });
            setOpen(true);
          }}>新增版本</Button>
        ]
      }}
      subTitle={`共 ${rows.length} 条版本 · ${rows.filter((row) => row.published).length} 条已发布`}
      content="未发布（published=false）的版本不参与解析；切换发布状态会立即使缓存失效"
      tabList={[
        { key: 'all', tab: '全部' },
        { key: 'yes', tab: '已发布' },
        { key: 'no', tab: '未发布' }
      ]}
      tabActiveKey={published}
      onTabChange={(key) => setPublished(key as 'all' | 'yes' | 'no')}
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：版本发布状态变更会立即失效解析缓存，请确认版本信息无误后再切换。
        </Typography.Text>
      ]}
    >
      <Table
        rowKey="id"
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 20, showTotal: (total) => `共 ${total} 条版本` }}
        locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="没有匹配的版本记录" /> }}
        scroll={{ x: 900 }}
      />
      <Modal
        title={editing ? '编辑版本' : '新增版本'}
        open={open}
        onCancel={() => setOpen(false)}
        destroyOnHidden
        onOk={async () => save(await form.validateFields())}
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item name="softwareKey" label="软件 key" rules={[{ required: true }]}><Input placeholder="nginx" /></Form.Item>
          <Form.Item name="osReleaseId" label="OS 行" rules={[{ required: true }]}>
            <Select options={oses.map((os) => ({ value: os.id, label: `${os.family} ${os.version}/${os.arch}` }))} />
          </Form.Item>
          <Form.Item name="version" label="版本号" rules={[{ required: true }]}><Input placeholder="1.28.0" /></Form.Item>
          <Form.Item name="method" label="安装方式" rules={[{ required: true }]}><Select options={methods.map((item) => ({ value: item, label: item }))} /></Form.Item>
          <Form.Item name="source" label="来源" rules={[{ required: true }]}><Input placeholder="nginx.org / https://nodejs.org" /></Form.Item>
          <Form.Item name="packageName" label="包名"><Input /></Form.Item>
          <Form.Item name="vendor" label="厂商"><Input /></Form.Item>
          <Form.Item name="notes" label="备注"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="published" label="已发布" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
}
