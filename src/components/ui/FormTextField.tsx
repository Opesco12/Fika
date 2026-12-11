import { useField, useFormikContext } from 'formik';
import { TextField, type TextFieldProps } from './TextField';

export type FormTextFieldProps = Omit<TextFieldProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> & {
  name: string;
};

export const FormTextField = ({ name, ...rest }: FormTextFieldProps) => {
  const [field, meta, helpers] = useField<string>(name);
  const { submitCount } = useFormikContext();
  const error = (meta.touched || submitCount > 0) ? meta.error : undefined;

  return (
    <TextField
      {...rest}
      value={field.value}
      onChangeText={helpers.setValue}
      onBlur={() => helpers.setTouched(true)}
      error={error}
    />
  );
};
