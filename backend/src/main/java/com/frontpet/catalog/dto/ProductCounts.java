package com.frontpet.catalog.dto;

/**
 * Contadores operacionais para o mini-dashboard do admin (CLAUDE.md §6/§7 —
 * sem métricas analíticas). Os produtos não controlam estoque: tudo que está
 * ativo pode ser pedido.
 */
public record ProductCounts(
        long ativos
) {
}
