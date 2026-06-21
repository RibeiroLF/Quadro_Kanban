import React from 'react';
import QuadroList from './QuadroList';

export default function Dashboard({ onAbrirQuadro }) {
  return <QuadroList onAbrirQuadro={onAbrirQuadro} />;
}
