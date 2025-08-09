import React from 'react';
import { Container, Box } from '@mui/material';

const AdminPageShell = ({ children, maxWidth = 'xl' }) => {
  return (
    <Container maxWidth={maxWidth} sx={{ py: 4 }}>
      <Box
        sx={{
          background: `
            radial-gradient(1200px 600px at 20% -10%, rgba(99,102,241,0.08), transparent 40%),
            radial-gradient(800px 400px at 90% 0%, rgba(236,72,153,0.06), transparent 35%),
            linear-gradient(180deg, rgba(248,250,252,0) 0%, rgba(238,242,255,0.6) 100%)
          `,
          borderRadius: 4,
        }}
      >
        {/* wrapper neutre pour éviter les refs null lors des transitions */}
        <Box sx={{ p: 0 }}>{children}</Box>
      </Box>
    </Container>
  );
};

export default AdminPageShell;


