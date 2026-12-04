import { useState } from 'react';
import { App, Button, Card, Form, Input, Space, Typography } from 'antd';
import { PageContainer } from '@ant-design/pro-components';
import { adminApi } from '../../services/api';

export function ResolveTestPage() {
  const { message } = App.useApp();
  const [result, setResult] = useState<unknown>();
  const [busy, setBusy] = useState(false);

  return (
    <PageContainer
      header={{ title: '解析测试台' }}
      subTitle={result ? '解析完成' : '等待输入'}
      content="与生产使用同一套解析服务代码，前端不做模拟"
      footer={[
        <Typography.Text key="hint" type="secondary">
          提示：测试结果包含 traceId，排查解析差异时请一并提供。
        </Typography.Text>
      ]}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card style={{ maxWidth: 900 }}>
        <Form layout="vertical" initialValues={{ osFamily: 'ubuntu', osVersion: '26.04', arch: 'x86_64', packCode: 'standard' }}
          onFinish={async (values) => {
            setBusy(true);
            try { setResult(await adminApi.resolveTest(values)); }
            catch (error) { message.error(String(error)); setResult(undefined); }
            finally { setBusy(false); }
          }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
            <Form.Item name="osFamily" label="OS Family"><Input /></Form.Item>
            <Form.Item name="osVersion" label="OS Version"><Input /></Form.Item>
            <Form.Item name="arch" label="架构"><Input /></Form.Item>
            <Form.Item name="packCode" label="服务包"><Input /></Form.Item>
          </div>
          <Button type="primary" htmlType="submit" loading={busy}>解析</Button>
        </Form>
      </Card>
      {result ? (
        <Card title="解析结果">
          <pre className="code-block">{JSON.stringify(result, null, 2)}</pre>
        </Card>
      ) : null}
      </Space>
    </PageContainer>
  );
}
