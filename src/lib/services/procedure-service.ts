import { Procedure } from '../types';

export const PROCEDURES_LIST: Procedure[] = [
  {
    id: 'proc-01',
    code: 'TP-01',
    name: 'Đăng ký kết hôn lần đầu',
    category: 'Tư pháp - Hộ tịch',
    description: 'Thủ tục giải quyết đăng ký kết hôn cho công dân cư trú trên địa bàn phường',
    processingDays: 1,
    fee: 0,
    requiredDocs: [
      'Tờ khai đăng ký kết hôn (theo mẫu)',
      'Giấy xác nhận tình trạng hôn nhân do UBND nơi thường trú cấp',
      'Căn cước công dân (VNeID Mức 2)'
    ],
    counterId: 'Q1'
  },
  {
    id: 'proc-02',
    code: 'TP-02',
    name: 'Đăng ký khai sinh & Cấp mã số định danh',
    category: 'Tư pháp - Hộ tịch',
    description: 'Đăng ký khai sinh cho trẻ sơ sinh và cấp số định danh cá nhân liên thông',
    processingDays: 1,
    fee: 0,
    requiredDocs: [
      'Giấy chứng sinh do cơ sở y tế cấp',
      'Tờ khai đăng ký khai sinh',
      'CCCD/VNeID của cha và mẹ'
    ],
    counterId: 'Q1'
  },
  {
    id: 'proc-03',
    code: 'CT-01',
    name: 'Chứng thực bản sao từ bản chính (Sao y công chứng)',
    category: 'Chứng thực & Sao y',
    description: 'Chứng thực bản sao các loại bằng cấp, giấy tờ, hợp đồng cá nhân',
    processingDays: 0,
    fee: 5000,
    requiredDocs: [
      'Bản chính giấy tờ cần sao y',
      'Bản photo cần chứng thực'
    ],
    counterId: 'Q2'
  },
  {
    id: 'proc-04',
    code: 'CT-02',
    name: 'Chứng thực chữ ký & Giấy ủy quyền',
    category: 'Chứng thực & Sao y',
    description: 'Chứng thực chữ ký công dân trên các văn bản, giấy ủy quyền theo quy định',
    processingDays: 0,
    fee: 10000,
    requiredDocs: [
      'Văn bản, hợp đồng cần chứng thực chữ ký',
      'CCCD/VNeID của người ký'
    ],
    counterId: 'Q2'
  },
  {
    id: 'proc-05',
    code: 'DD-01',
    name: 'Đăng ký biến động đất đai / Cập nhật biến động',
    category: 'Đất đai - Địa chính',
    description: 'Tiếp nhận hồ sơ chuyển nhượng, tặng cho, thừa kế Quyền sử dụng đất',
    processingDays: 10,
    fee: 50000,
    requiredDocs: [
      'Giấy chứng nhận Quyền sử dụng đất (Sổ hồng/Sổ đỏ)',
      'Hợp đồng chuyển nhượng/tặng cho đã công chứng',
      'VNeID của các bên tham gia'
    ],
    counterId: 'Q3'
  },
  {
    id: 'proc-06',
    code: 'KD-01',
    name: 'Đăng ký thành lập Hộ kinh doanh',
    category: 'Đăng ký kinh doanh',
    description: 'Cấp Giấy chứng nhận đăng ký hộ kinh doanh cá thể tại địa bàn phường',
    processingDays: 3,
    fee: 100000,
    requiredDocs: [
      'Giấy đề nghị đăng ký hộ kinh doanh',
      'Hợp đồng thuê mặt bằng/sở hữu địa điểm',
      'CCCD/VNeID chủ hộ kinh doanh'
    ],
    counterId: 'Q4'
  },
  {
    id: 'proc-07',
    code: 'XD-01',
    name: 'Xin cấp Giấy phép xây dựng nhà ở riêng lẻ',
    category: 'Xây dựng - Đô thị',
    description: 'Tiếp nhận hồ sơ xin cấp phép xây dựng, sửa chữa nhà ở dân dụng',
    processingDays: 15,
    fee: 75000,
    requiredDocs: [
      'Đơn xin cấp phép xây dựng',
      'Bản vẽ thiết kế kỹ thuật xây dựng',
      'Giấy chứng nhận quyền sử dụng đất'
    ],
    counterId: 'Q4'
  }
];

export function getProcedureById(id: string): Procedure | undefined {
  return PROCEDURES_LIST.find(p => p.id === id);
}

export function getProceduresByCategory(category: string): Procedure[] {
  if (!category || category === 'Tất cả') return PROCEDURES_LIST;
  return PROCEDURES_LIST.filter(p => p.category === category);
}
