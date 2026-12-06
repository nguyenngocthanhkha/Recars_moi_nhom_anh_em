import test from 'node:test';
import assert from 'node:assert/strict';
import Car from '../models/Car.js';
import { answerReCarsChat } from './chatService.js';

test('answers ReCars deposit questions without an external API key', async () => {
  const { reply } = await answerReCarsChat(
    'Mình muốn thuê xe tự lái ở Quy Nhơn trong 2 ngày, cần đặt cọc thế nào?',
  );

  assert.match(reply, /30%/);
  assert.match(reply, /3 ngày/);
});

test('answers cancellation and refund policy when both are mentioned', async () => {
  const { reply } = await answerReCarsChat('Hủy đơn đã cọc có được hoàn tiền không?');

  assert.match(reply, /không tự động hoàn tiền/);
});

test('redirects questions outside ReCars support scope', async () => {
  const { reply } = await answerReCarsChat('Bạn kể chuyện cười đi');

  assert.match(reply, /chỉ hỗ trợ tìm xe, đặt xe, thanh toán/);
});

test('gives a readable step-by-step SePay Sandbox deposit guide', async () => {
  const { reply } = await answerReCarsChat('Mình thanh toán tiền cọc từng bước thế nào?');

  assert.match(reply, /1\. Chọn xe/);
  assert.match(reply, /4\. Chọn “Thanh toán qua SePay”/);
  assert.match(reply, /SePay Sandbox/);
  assert.match(reply, /tối đa 3 ngày/);
});

test('recommends cars by requested style using the active ReCars catalog', async () => {
  const originalFind = Car.find;
  const cars = [
    { name: 'Mercedes-AMG GT', type: 'Thể thao', seats: 2, price: 3800000, location: 'Quy Nhơn', modes: ['self'] },
    { name: 'Porsche Panamera', type: 'Sedan', seats: 4, price: 3500000, location: 'Quy Nhơn', modes: ['self'] },
  ];
  Car.find = () => {
    const query = {
      select: () => query,
      sort: () => query,
      limit: () => query,
      lean: async () => cars,
    };
    return query;
  };

  try {
    const { reply } = await answerReCarsChat('Mình thích phong cách mạnh mẽ, đẹp sang thì chọn xe nào?');

    assert.match(reply, /Mercedes-AMG GT/);
    assert.match(reply, /Porsche Panamera/);
    assert.match(reply, /mạnh mẽ/);
    assert.match(reply, /sang trọng/);
  } finally {
    Car.find = originalFind;
  }
});

test('politely refuses disrespectful prompts even when they mention cars', async () => {
  const { reply } = await answerReCarsChat('Tư vấn xe, đồ ngu');

  assert.match(reply, /không hỗ trợ nội dung nhạy cảm, riêng tư hoặc thiếu tôn trọng/);
});

test('politely refuses sensitive prompts even when they mention ReCars topics', async () => {
  const { reply } = await answerReCarsChat('Tư vấn xe và câu hỏi tình dục');

  assert.match(reply, /không hỗ trợ nội dung nhạy cảm, riêng tư hoặc thiếu tôn trọng/);
});

test('answers ReCars pickup location with map guidance', async () => {
  const { reply } = await answerReCarsChat('Địa điểm nhận trả xe ở đâu và xem bản đồ thế nào?');

  assert.match(reply, /Trường Đại học Quy Nhơn/);
  assert.match(reply, /mô phỏng phục vụ đồ án/);
  assert.match(reply, /Xem đường đi/);
});
