package com.esfoundation.backend.dtos.request;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignBatchesRequest {
    private List<Long> batchIds;
}