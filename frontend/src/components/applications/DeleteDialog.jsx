import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function DeleteDialog({ app, onCancel, onConfirm }) {
  return (
    <AlertDialog open={Boolean(app)} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="rounded-2xl" data-testid="delete-confirmation-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">Delete this application?</AlertDialogTitle>
          <AlertDialogDescription>
            {app && <>Your application to <strong>{app.company}</strong> ({app.position}) and its history will be permanently removed.</>}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="cancel-delete-button">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-rose-600 hover:bg-rose-700" data-testid="confirm-delete-button">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
