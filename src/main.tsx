import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider, App as AntdApp, type ThemeConfig } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import './styles.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

const theme: ThemeConfig = {
  token: {
    colorPrimary: '#0f766e',
    colorInfo: '#0f766e',
    colorSuccess: '#12b76a',
    colorWarning: '#f79009',
    colorError: '#f04438',
    colorBgLayout: '#f4f7f6',
    colorText: '#101828',
    colorTextSecondary: '#667085',
    colorBorderSecondary: '#e4ebe9',
    borderRadius: 10,
    borderRadiusLG: 14,
    fontSize: 14,
    controlHeight: 38,
    wireframe: false
  },
  components: {
    Button: { controlHeight: 38, fontWeight: 500, primaryShadow: '0 6px 16px rgba(15, 118, 110, 0.20)' },
    Card: { headerFontSize: 16 },
    Table: { headerBg: '#f6faf9', headerColor: '#475467', rowHoverBg: '#f6faf9', cellPaddingBlock: 14 },
    Input: { activeShadow: '0 0 0 3px rgba(15, 118, 110, 0.10)' },
    Modal: { titleFontSize: 18 }
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={zhCN} theme={theme}>
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  </StrictMode>
);
