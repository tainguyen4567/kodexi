import { api } from './api';

export const subscriberService = {
  async subscribe(email: string, source = 'FOOTER', productId?: string) {
    const { data } = await api.post('/subscribers', { email, source, productId });
    return data;
  },
};
