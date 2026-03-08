"use client";

import { Button } from "@/components/atoms/button";

type ClaimReceiptItemButtonProps = {
	disabled?: boolean;
	claiming?: boolean;
	onClaim: () => Promise<void> | void;
};

export default function ClaimReceiptItemButton({
	disabled = false,
	claiming = false,
	onClaim,
}: ClaimReceiptItemButtonProps) {
	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			disabled={disabled || claiming}
			onClick={() => {
				void onClaim();
			}}
		>
			{claiming ? "Claiming..." : "Claim"}
		</Button>
	);
}