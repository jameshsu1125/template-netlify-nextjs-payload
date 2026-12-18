import { REST_PATH } from '@/settings/config';
import { faker } from '@faker-js/faker';
import { mergePath } from 'lesca-fetcher';
import { HttpResponse, http } from 'msw';

export const handlers = [
  http.get(mergePath(REST_PATH.connect), () => {
    return HttpResponse.json({
      userId: faker.string.uuid(),
      id: faker.number.int(10),
      title: faker.lorem.lines(1),
      completed: faker.datatype.boolean(),
    });
  }),
  // 沒有存過主題：回傳空陣列，前端維持內建主題
  http.get(mergePath(REST_PATH.themes), () => {
    return HttpResponse.json({ res: true, msg: 'mock', collection: 'theme', data: [] });
  }),
  http.get('/api', () => {
    return new HttpResponse(null, {
      status: 404,
      statusText: 'Out Of Service',
    });
  }),
];
