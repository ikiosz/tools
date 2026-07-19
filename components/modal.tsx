import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { cn } from '../lib/utils';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from './ui/dialog';

interface ModalProps {
	title?: string;
	description?: string;
	isOpen: boolean;
	onClose: () => void;
	children?: React.ReactNode;
	className?: string;
}

export const Modal = ({
	className,
	title,
	description,
	isOpen,
	onClose,
	children,
}: ModalProps) => {
	const onChange = (open: boolean) => {
		if (!open) {
			onClose();
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onChange}>
			<DialogContent
				className={cn(
					'w-full h-[calc(100dvh-80px)] min-w-fit',
					className
				)}
				aria-describedby={description ? undefined : 'modal-description'}
			>
				<DialogHeader>
					{title ? (
						<DialogTitle>{title}</DialogTitle>
					) : (
						<VisuallyHidden>
							<DialogTitle>Modal</DialogTitle>
						</VisuallyHidden>
					)}
					{description ? (
						<DialogDescription>{description}</DialogDescription>
					) : (
						<VisuallyHidden>
							<DialogTitle id="modal-description">
								This is a modal dialog. Please provide a
								description.
							</DialogTitle>
						</VisuallyHidden>
					)}
				</DialogHeader>
				<div>{children}</div>
			</DialogContent>
		</Dialog>
	);
};
