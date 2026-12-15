// COMPONENTS //
import AccordianCommon from "@/components/AccordianCommon";

// STYLES //
import styles from "@/styles/pages/Investor.module.scss";

/**
 * Renders one node of the tree from buildInvestorTree: its document rows as a
 * table, then each nested group as its own collapsed accordion, which renders
 * this component again. Depth is whatever the data has.
 *
 * `renderFile(row, file)` returns the enclosure link, so the page keeps its
 * existing download / play markup.
 */
export default function InvestorNode({ node, renderFile, depth = 0 }) {
	if (!node) return null;

	const { rows, groups } = node;

	return (
		<div>
			{rows.length > 0 && (
				<div className={styles.table_wrap}>
					<table>
						<thead>
							<tr>
								<th>Details</th>
								<th>Enclosures</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((row, rowIndex) => (
								<tr key={`${row.id ?? "row"}-${rowIndex}`}>
									<td>{row.title}</td>
									<td>
										{row.files.map((file) => (
											<div key={file.id ?? file.url}>{renderFile(row, file)}</div>
										))}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{groups.length > 0 && (
				<div className={depth > 0 ? styles.sub_category_wrap : undefined}>
					<AccordianCommon
						defaultIndex={null}
						fontStyle={"text_md"}
						fontWeight={"f_w_m"}
						fontFamily={"font_primary"}
						fontColor={"color_light_black"}
						items={groups.map((group) => ({
							title: group.title,
							children: (
								<InvestorNode
									node={group}
									renderFile={renderFile}
									depth={depth + 1}
								/>
							),
						}))}
					/>
				</div>
			)}
		</div>
	);
}
