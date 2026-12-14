SELECT coupon_id, discount, message
FROM fn_check_coupon($1::text, $2::numeric, TRUE);