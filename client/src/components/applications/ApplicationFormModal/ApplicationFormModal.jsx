import { useId, useState } from 'react';
import { createApplication, updateApplication } from '../../../api/applicationsApi.js';
import { EMPTY_APPLICATION_FORM } from '../../../constants/application.js';
import { useToast } from '../../../hooks/useToast.js';
import { applicationToFormValues, todayInputValue } from '../../../utils/format.js';
import { Button } from '../../ui/Button/Button.jsx';
import { Modal } from '../../ui/Modal/Modal.jsx';
import { ApplicationForm } from '../ApplicationForm/ApplicationForm.jsx';

export function ApplicationFormModal({ isOpen, application, onClose, onSaved }) {
  const formId = useId();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = Boolean(application);

  const initialValues = isEdit
    ? applicationToFormValues(application)
    : { ...EMPTY_APPLICATION_FORM, appliedDate: todayInputValue() };

  async function handleSubmit(payload) {
    const saved = isEdit ? await updateApplication(application.id, payload) : await createApplication(payload);
    setIsSaving(false);
    showToast(isEdit ? `Updated ${saved.company}.` : `Added ${saved.company}.`);
    onSaved(saved);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      dismissible={!isSaving}
      title={isEdit ? 'Edit application' : 'Add application'}
      description={isEdit ? `${application.role} at ${application.company}` : 'Fields marked * are required.'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSaving}>
            {isEdit ? 'Save changes' : 'Add application'}
          </Button>
        </>
      }
    >
      <ApplicationForm
        key={application?.id ?? 'new'}
        id={formId}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onSubmittingChange={setIsSaving}
      />
    </Modal>
  );
}
