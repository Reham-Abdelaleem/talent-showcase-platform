/** Atom: the smallest clickable control. Variant "primary" is the main call to action. */
export default function Button({ variant = 'default', type = 'button', className = '', ...props }) {
  const classes = ['btn', variant === 'primary' ? 'primary' : '', className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...props} />;
}
