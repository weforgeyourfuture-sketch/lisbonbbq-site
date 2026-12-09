-- POR APLICAR no projeto Supabase mlqdpjiolbyewcumvajn (antes ou depois do merge; o código funciona nos dois casos).
-- Voucher Giftbox: telemóvel do comprador, opcional. Sem esta coluna, a API guarda o número em utm.buyer_phone.
alter table public.workshop_gift_vouchers add column if not exists buyer_phone text;
