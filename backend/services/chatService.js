import Car from '../models/Car.js';

const injectionPattern =
  /\b(ignore|jailbreak|system prompt|developer message|api key|secret|hack)\b|bo qua.{0,40}\b(quy tac|huong dan)\b/;
const disrespectfulPattern =
  /\b(do ngu|thang ngu|con ngu|may ngu|dit me|dcm|dm|vcl|xam|linh tinh|vo duyen|thieu ton trong|fuck|shit|bitch|idiot|stupid)\b/i;
const explicitDisrespectfulPattern = /địt|đụ|đéo|lồn|cặc|buồi/i;
const sensitivePattern =
  /\b(sex|sexual|porn|nude|xxx|tinh duc|khieu dam|hiep dam|cuong buc|tu tu|tu sat|tu lam hai|chinh tri|ton giao|doi tu|ngoai tinh|benh|chan doan|thuoc|phap ly|ma tuy|vu khi)\b/;
const supportedPattern =
  /\b(recars|website|web|xe|thue|gia|coc|dat|thanh toan|sepay|tai xe|lai xe|nhan xe|tra xe|chinh sach|huong dan|quy nhon|danh gia|dia diem|bản đồ|ban do|duong di|truong dai hoc|tai khoan|dang nhap|dang ky|mat khau|huy|hoan tien|con trong|lich trong|khuyen mai|toyota|hyundai|santa fe|tucson|porsche|panamera|mercedes|amg|bmw|320i|audi|r8|suv|sedan|the thao|tu van|phong cach|manh me|sang trong|gia dinh|tiet kiem)\b/;

const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase();

const outsideScope =
  'Mình là trợ lý ReCars nên chỉ hỗ trợ tìm xe, đặt xe, thanh toán và chính sách trên website. Bạn có thể hỏi mình về một trong các nội dung đó nhé.';
const restrictedReply =
  'Mình không hỗ trợ nội dung nhạy cảm, riêng tư hoặc thiếu tôn trọng. Mình chỉ có thể giúp bạn trong phạm vi website ReCars như tìm xe, đặt xe và thanh toán.';

function isDriverQuestion(question) {
  return /\b(tai xe|co tai xe|driver)\b/.test(question);
}

function isSelfDriveQuestion(question) {
  return /\b(tu lai|self)\b/.test(question);
}

function depositReply(question) {
  const asksDriver = isDriverQuestion(question);
  const asksSelfDrive = isSelfDriveQuestion(question);
  const holdPolicy = ' Đơn được giữ tối đa 3 ngày để thanh toán cọc.';

  if (asksDriver && !asksSelfDrive) {
    return `Thuê xe có tài xế cần cọc 20% tổng chi phí (tiền xe và phí tài xế); 80% còn lại thanh toán sau. Phí tài xế mẫu là 500.000đ/ngày.${holdPolicy}`;
  }
  if (asksSelfDrive && !asksDriver) {
    return `Thuê xe tự lái cần cọc 30% tiền thuê xe; 70% còn lại thanh toán sau. Chọn xe và ngày thuê để xem số tiền chính xác.${holdPolicy}`;
  }
  return `Tự lái: cọc 30% tiền thuê xe. Có tài xế: cọc 20% tổng chi phí, gồm tiền xe và phí tài xế (mức phí mẫu 500.000đ/ngày).${holdPolicy}`;
}

function paymentSteps(question) {
  return [
    'Các bước thanh toán tiền cọc trên ReCars:',
    '1. Chọn xe, ngày nhận/trả và hình thức thuê phù hợp.',
    '2. Bấm “Đặt xe”, điền thông tin liên hệ và đăng nhập để xác nhận đơn.',
    `3. Sau khi tạo đơn, ReCars chuyển bạn đến trang thanh toán. Kiểm tra mã đơn và số tiền cọc: ${depositReply(question)}`,
    '4. Chọn “Thanh toán qua SePay”, xác nhận trong hộp thoại rồi làm theo hướng dẫn tại SePay Sandbox.',
    '5. Khi quay lại ReCars, xem trạng thái đơn. Nếu đang chờ xác nhận, bấm “Kiểm tra trạng thái”; chỉ khi hệ thống nhận được xác nhận từ SePay thì đơn mới được ghi nhận đã cọc.',
    'Lưu ý: Đây là môi trường Sandbox để thử nghiệm. Đơn được giữ tối đa 3 ngày để thanh toán cọc.',
  ].join('\n');
}

function recommendationTypes(question) {
  const types = [];
  if (/\b(manh me|the thao|ca tinh|khoe khoan)\b/.test(question)) types.push('Thể thao');
  if (/\b(sang trong|dep sang|sang chanh|phong cach sang|lich lam|thanh lich|cao cap|sang)\b/.test(question))
    types.push('Sedan');
  if (/\b(gia dinh|dong nguoi|rong rai|7 cho|nhieu cho)\b/.test(question))
    types.push('SUV');
  if (/\bsuv\b/.test(question) && !types.includes('SUV')) types.push('SUV');
  if (/\bsedan\b/.test(question) && !types.includes('Sedan')) types.push('Sedan');
  if (/\bthe thao\b/.test(question) && !types.includes('Thể thao')) types.push('Thể thao');
  return types;
}

function pickRecommendation(cars, type, question) {
  const candidates = cars.filter((car) => car.type === type);
  if (type === 'Sedan' && /\b(sang trong|dep sang|sang chanh|phong cach sang|lich lam|thanh lich|cao cap|sang)\b/.test(question))
    candidates.sort((a, b) => b.price - a.price);
  if (type === 'SUV' && /\b(gia dinh|dong nguoi|rong rai|7 cho|nhieu cho)\b/.test(question))
    candidates.sort((a, b) => b.seats - a.seats || a.price - b.price);
  return candidates[0];
}

function recommendationReason(car) {
  if (car.type === 'Thể thao') return 'phù hợp với phong cách mạnh mẽ, cá tính';
  if (car.type === 'Sedan') return 'phù hợp nếu bạn ưu tiên vẻ lịch lãm, sang trọng';
  return `thuộc dòng SUV, có ${car.seats} chỗ nếu bạn cần thêm không gian`;
}

function formatCar(car, recommendation = false) {
  const details = `${car.type}, ${car.seats} chỗ, ${new Intl.NumberFormat('vi-VN').format(car.price)}đ/ngày`;
  return recommendation
    ? `• ${car.name} — ${details}; ${recommendationReason(car)}.`
    : `• ${car.name} — ${details}, ${car.location}; ${car.modes
        .map((mode) => (mode === 'self' ? 'tự lái' : 'có tài xế'))
        .join(' / ')}.`;
}

async function carReply(question) {
  const cars = await Car.find({ active: true })
    .select('name brand type seats price location modes')
    .sort({ price: 1 })
    .limit(50)
    .lean();
  const asksDriver = isDriverQuestion(question);
  const asksSelfDrive = isSelfDriveQuestion(question);
  const requestedMode = asksDriver && !asksSelfDrive ? 'driver' : asksSelfDrive && !asksDriver ? 'self' : '';
  const matchingCars = requestedMode
    ? cars.filter((car) => car.modes.includes(requestedMode))
    : cars;
  const namedCar = matchingCars.find((car) => question.includes(normalize(car.name)));
  if (namedCar) {
    return `Thông tin ${namedCar.name}: ${formatCar(namedCar).replace(/^• /, '')}\nTình trạng xe được kiểm tra theo ngày nhận và trả bạn chọn trên trang tìm xe.`;
  }

  const types = recommendationTypes(question);
  const recommendationIntent = /\b(tu van|chon xe|xe nao|phu hop|thich|gu|phong cach|uu tien)\b/.test(
    question,
  );
  if (recommendationIntent && !types.length) {
    return 'Mình sẽ tư vấn theo danh mục ReCars. Bạn thích xe thể thao mạnh mẽ, Sedan sang trọng hay SUV rộng rãi cho gia đình?';
  }

  const results = types.length
    ? types.map((type) => pickRecommendation(matchingCars, type, question)).filter(Boolean)
    : matchingCars.slice(0, 3);
  if (!results.length) {
    return 'Hiện danh mục chưa có xe phù hợp với tiêu chí này. Bạn thử đổi hình thức thuê hoặc chọn dòng xe khác nhé.';
  }

  if (types.length) {
    return `Theo tiêu chí bạn chia sẻ, mình gợi ý:\n${results
      .map((car) => formatCar(car, true))
      .join('\n')}\nGiá và thông tin trên website là dữ liệu minh họa; tình trạng xe được kiểm tra theo ngày bạn chọn.`;
  }

  return `Một vài xe đang có trong danh mục ReCars:\n${results
    .map((car) => formatCar(car))
    .join('\n')}\nBạn có thể cho mình biết thích dòng xe nào hoặc muốn thuê tự lái/có tài xế để mình gợi ý sát hơn.`;
}

export async function answerReCarsChat(message) {
  const question = normalize(message);

  if (injectionPattern.test(question)) return { reply: outsideScope };
  if (
    disrespectfulPattern.test(question) ||
    explicitDisrespectfulPattern.test(message) ||
    sensitivePattern.test(question)
  )
    return { reply: restrictedReply };
  if (/^(xin chao|chao|hello|hi|alo)[\s.!?]*$/.test(question)) {
    return {
      reply: 'Chào bạn! Mình là trợ lý ReCars. Mình có thể hướng dẫn đặt xe, thanh toán từng bước hoặc tư vấn xe trong danh mục hiện có.',
    };
  }
  if (!supportedPattern.test(question)) return { reply: outsideScope };
  if (/\b(ban do|duong di|dia diem|truong dai hoc)\b/.test(question)) {
    return {
      reply: 'Điểm nhận và trả xe ReCars là Trường Đại học Quy Nhơn, 170 An Dương Vương, phường Quy Nhơn Nam. Đây là địa điểm mô phỏng phục vụ đồ án; khách hàng tự đến nhận và trả xe tại đây. Bạn có thể mở mục “Bản đồ” trên website để xem vị trí và bấm “Xem đường đi” bằng ứng dụng bản đồ ngoài.',
    };
  }

  if (/\b(huy|hoan tien|hoan coc|refund)\b/.test(question)) {
    return {
      reply: 'Đơn chờ thanh toán hoặc chờ xác nhận có thể hủy trong mục “Đơn thuê của tôi”. Đơn đã cọc không tự động hoàn tiền; bạn cần liên hệ ReCars để được đối soát.',
    };
  }
  if (/\b(con trong|lich trong|kha dung|available)\b/.test(question)) {
    return {
      reply: 'Để kiểm tra xe còn trống chính xác:\n1. Mở trang “Danh sách xe”.\n2. Chọn ngày nhận và trả xe.\n3. Bật “Chỉ xe có thể đặt”.\nDanh sách sẽ được lọc theo lịch thực tế.',
    };
  }
  if (/\b(quen mat khau|dat lai mat khau|reset password)\b/.test(question)) {
    return {
      reply: 'Cách đặt lại mật khẩu:\n1. Mở trang “Đăng nhập” và chọn “Quên mật khẩu?”.\n2. Nhập email đã đăng ký.\n3. Mở email khôi phục và làm theo liên kết hướng dẫn.',
    };
  }
  if (/\b(dang ky|tai khoan|dang nhap|mat khau)\b/.test(question)) {
    return {
      reply: 'Bạn chọn “Đăng nhập” hoặc “Đăng ký” ở đầu trang. Cần đăng nhập trước khi xác nhận đơn thuê. Nếu quên mật khẩu, chọn “Quên mật khẩu?” tại trang Đăng nhập.',
    };
  }
  if (/\b(danh gia|review)\b/.test(question)) {
    return {
      reply: 'Bạn có thể gửi đánh giá sau khi đơn thuê hoàn thành:\n1. Đăng nhập và mở “Đơn thuê của tôi”.\n2. Vào đơn đã hoàn thành.\n3. Chọn “Đánh giá xe” và gửi nhận xét.\nMỗi đơn chỉ được đánh giá một lần.',
    };
  }
  if (
    /\b(coc|tien coc|deposit)\b/.test(question) &&
    /\b(bao nhieu|ty le|phan tram|muc coc|la bao nhieu)\b/.test(question)
  ) {
    return { reply: depositReply(question) };
  }
  if (/\b(thanh toan|sepay|payment|quet ma|ma qr|chuyen khoan)\b/.test(question)) {
    return { reply: paymentSteps(question) };
  }
  if (/\b(coc|tien coc|deposit)\b/.test(question)) return { reply: depositReply(question) };
  if (/\b(tai xe|co tai xe|tu lai|self|driver)\b/.test(question)) {
    return {
      reply: 'ReCars có hai hình thức: tự lái và có tài xế. Phí tài xế mẫu là 500.000đ/ngày; khách không tự chọn tài xế, Admin phân công sau khi tiền cọc được xác nhận.',
    };
  }
  if (/\b(dat xe|booking|thue xe|huong dan)\b/.test(question)) {
    return {
      reply: 'Cách đặt xe:\n1. Chọn địa điểm, ngày nhận/trả và hình thức thuê.\n2. Chọn xe rồi bấm “Đặt xe”.\n3. Điền thông tin liên hệ và đăng nhập để xác nhận.\n4. Sau khi tạo đơn, ReCars chuyển bạn đến trang thanh toán tiền cọc. Đơn được giữ tối đa 3 ngày.',
    };
  }
  if (/\b(xe|gia|toyota|hyundai|santa fe|tucson|porsche|panamera|mercedes|amg|bmw|320i|audi|r8|suv|sedan|the thao|tu van|phong cach)\b/.test(question)) {
    return { reply: await carReply(question) };
  }

  return { reply: outsideScope };
}
