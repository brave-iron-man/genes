import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
const monitoringCallback = () => {};

const ComparativeAnalysisIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="比对分析"
        secondTitle="分析介绍"
        monitoringCallback={monitoringCallback}
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>比对分析</span>
          </div>
          <div className="introduce-content">
            <div>
              采用bwa（0.7.17-r1188）mem模式将经过过滤后得到的高质量数据比对到参考基因组上，比对的参数按照bwa mem的默认参数，通过管道将比对结果通过samtools（1.8）转化为排序后的bam文件。采用“FixMateInformation”命令确保所有的Paired-end reads信息之间的一致性。测序数据的生成过程涉及到文库的扩增和簇的形成，这两个步骤容易产生一些 Duplicates（即PCR Duplicates和Optical Duplicates），这些Duplicates不能作为变异检测的证据。采用Picard软件包中的“MarkDuplicates”去除Duplicates，即如果多个Paired Reads比对后具有相同的染色体坐标，则仅保留分值最高的Paired Reads。InDel附近的reads最容易出现Mapping错误，为了尽量减少由于Mapping错误导致的SNP，需要对InDel附近的 reads重新进行比对，以提高SNP Calling的准确性，采用GATK程序中的IndelRealigner命令对所有InDel附近的reads进行重新比对，以提高SNP预测的准确率。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ComparativeAnalysisIntroduce;
