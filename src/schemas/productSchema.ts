import { z } from 'zod';
import { PriceType, ProductIconKey, ProductStatus } from '../types';

export const PRODUCT_ICON_KEYS = [
  'cloud',
  'server',
  'database',
  'hard-drive',
  'file-signature',
  'receipt',
  'key-round',
  'phone-call',
  'bot',
  'headphones',
  'mic',
  'scan-face',
  'shield-check',
  'shield-alert',
  'globe-lock',
  'laptop-minimal-check',
  'cpu',
  'sparkles',
] as const satisfies readonly ProductIconKey[];

export function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export interface ProductFormValues {
  name: string;
  nameEn: string;
  slug: string;
  category: 'cloud' | 'office' | 'ai' | 'security';
  tagline: string;
  description: string;
  features: string[];
  iconKey: ProductIconKey;
  priceType: PriceType;
  priceAmount: string;
  pricingUnit: string;
  priceNote: string;
  priceSource: string;
  priceCheckedAt: string;
  status: ProductStatus;
  isNew: boolean;
}

export function createProductFormSchema(options?: {
  existingSlugs?: string[];
  currentSlug?: string;
}) {
  const existingSet = new Set(
    (options?.existingSlugs || []).map((s) => s.trim().toLowerCase())
  );
  const currentNormalized = options?.currentSlug?.trim().toLowerCase();

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(3, 'Tên sản phẩm phải có ít nhất 3 ký tự')
        .max(80, 'Tên sản phẩm không được vượt quá 80 ký tự'),
      nameEn: z
        .string()
        .trim()
        .max(100, 'Tên tiếng Anh không được vượt quá 100 ký tự'),
      slug: z
        .string()
        .trim()
        .min(2, 'Mã sản phẩm (slug) phải có ít nhất 2 ký tự')
        .max(80, 'Mã sản phẩm (slug) tối đa 80 ký tự')
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          'Slug chỉ được chứa chữ thường không dấu, số và dấu gạch nối (-)'
        ),
      category: z.enum(['cloud', 'office', 'ai', 'security'], {
        message: 'Vui lòng chọn nhóm giải pháp hợp lệ',
      }),
      tagline: z
        .string()
        .trim()
        .min(1, 'Vui lòng nhập tagline ngắn cho sản phẩm')
        .max(120, 'Tagline không được vượt quá 120 ký tự'),
      description: z
        .string()
        .trim()
        .min(1, 'Vui lòng nhập mô tả sản phẩm')
        .max(500, 'Mô tả không được vượt quá 500 ký tự'),
      features: z
        .array(
          z
            .string()
            .trim()
            .min(1, 'Tính năng không được để trống (hãy xóa dòng trống nếu không dùng)')
            .max(100, 'Mỗi tính năng không được vượt quá 100 ký tự')
        )
        .max(3, 'Chỉ được thêm tối đa 3 tính năng'),
      iconKey: z.enum(PRODUCT_ICON_KEYS, {
        message: 'Vui lòng chọn biểu tượng từ danh sách có sẵn',
      }),
      priceType: z.enum(['official', 'reference', 'contact'], {
        message: 'Vui lòng chọn loại giá',
      }),
      priceAmount: z.string().trim(),
      pricingUnit: z
        .string()
        .trim()
        .max(60, 'Đơn vị tính tối đa 60 ký tự'),
      priceNote: z
        .string()
        .trim()
        .max(160, 'Ghi chú giá tối đa 160 ký tự'),
      priceSource: z
        .string()
        .trim()
        .max(160, 'Nguồn giá tối đa 160 ký tự'),
      priceCheckedAt: z.string().trim(),
      status: z.enum(['draft', 'published', 'hidden'], {
        message: 'Trạng thái không hợp lệ',
      }),
      isNew: z.boolean(),
    })
    .superRefine((data, ctx) => {
      const normalizedSlug = data.slug.trim().toLowerCase();
      if (
        normalizedSlug !== currentNormalized &&
        existingSet.has(normalizedSlug)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['slug'],
          message: 'Mã sản phẩm (slug) đã tồn tại, vui lòng chọn mã khác',
        });
      }

      if (data.priceType !== 'contact') {
        if (!data.priceAmount) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['priceAmount'],
            message: 'Vui lòng nhập mức giá (số nguyên từ 0)',
          });
        } else {
          if (!/^\d+$/.test(data.priceAmount)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['priceAmount'],
              message: 'Mức giá phải là số nguyên không âm (>= 0)',
            });
          } else {
            const parsed = Number(data.priceAmount);
            if (!Number.isSafeInteger(parsed) || parsed < 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['priceAmount'],
                message: 'Mức giá phải là số nguyên từ 0 trở lên',
              });
            }
          }
        }

        if (!data.pricingUnit) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['pricingUnit'],
            message: 'Vui lòng nhập đơn vị tính (ví dụ: VNĐ / tháng)',
          });
        }

        if (!data.priceSource) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['priceSource'],
            message:
              'Bắt buộc nhập nguồn giá khi chọn Giá niêm yết hoặc Giá tham khảo',
          });
        }

        if (!data.priceCheckedAt) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['priceCheckedAt'],
            message: 'Vui lòng chọn ngày tra cứu giá',
          });
        } else {
          const checkedDate = new Date(data.priceCheckedAt);
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (isNaN(checkedDate.getTime()) || checkedDate > today) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['priceCheckedAt'],
              message: 'Ngày tra cứu không được lớn hơn ngày hiện tại',
            });
          }
        }
      }
    });
}
